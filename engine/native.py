"""Local, trusted Python art modules only. Skia layers -> GPU compositing -> NVENC."""
from pathlib import Path
import os,sys,subprocess,json,importlib.util
import numpy as np
import skia as sk
import moderngl as gl

def pipeline(w,h):
    ctx=gl.create_standalone_context(require=330)
    device=ctx.info['GL_RENDERER']
    if 'NVIDIA' not in device.upper(): raise RuntimeError('Expected NVIDIA OpenGL, got '+device)
    graphics=sk.GrDirectContext.MakeGL()
    info=sk.ImageInfo.Make(w,h,sk.kRGBA_8888_ColorType,sk.kPremul_AlphaType)
    layer=sk.Surface.MakeRenderTarget(graphics,sk.Budgeted.kNo,info)
    target=sk.Surface.MakeRenderTarget(graphics,sk.Budgeted.kNo,info)
    if not layer or not target:raise RuntimeError("Cannot allocate GPU drawing surfaces")
    shader=sk.RuntimeEffect.MakeForShader("""
        uniform shader layer;
        uniform float2 resolution;
        uniform float tick;
        half4 main(float2 xy){
            float2 uv=xy/resolution;
            half3 color=layer.eval(xy).rgb;
            half3 halo=half3(0);
            for(int i=0;i<16;++i){
                float a=float(i)*2.4;
                float2 delta=float2(cos(a),sin(a))*sqrt(float(i)+1.0)*4.;
                halo+=max(layer.eval(xy+delta).rgb-.72,half3(0))*.024;
            }
            float2 v=(uv-.5)*float2(1.05,1.);
            float n=fract(52.982*fract(dot(xy+tick,float2(.06711056,.00583715))));
            return half4((color+halo)*(1.-.58*dot(v,v))+(n-.5)*.013,1.);
        }
    """)
    def post(arr,f):
        builder=sk.RuntimeShaderBuilder(shader)
        builder.setChild('layer',layer.makeImageSnapshot().makeShader())
        builder.setUniform('tick',float(f%4))
        builder.setUniform('resolution',[float(w),float(h)])
        target.getCanvas().drawPaint(sk.Paint(Shader=builder.makeShader()))
        if not target.readPixels(info,arr,arr.strides[0],0,0):raise RuntimeError('OpenGL readback failed')
        return memoryview(arr).cast('B')
    return post,device,layer,graphics,ctx

def main(spec):
    config=json.loads(Path(spec).read_text(encoding='utf8'))
    directory=Path(config['dir'])
    w=config['width']
    h=w*9//16
    module=importlib.util.spec_from_file_location('art',directory/'art.py')
    art=importlib.util.module_from_spec(module)
    module.loader.exec_module(art)
    pixels=np.zeros((h,w,4),dtype=np.uint8)
    surface=sk.Surface(pixels,colorType=sk.kRGBA_8888_ColorType)
    if not config.get("preview"):
        post,device,surface,graphics,ctx=pipeline(w,h)
    cv=surface.getCanvas()
    cv.scale(w/1920,w/1920)
    preview=config.get('preview')
    if not preview:
        print(device,'+ h264_nvenc',flush=True)
    font=sk.Font(sk.Typeface.MakeFromName('Segoe UI',sk.FontStyle.Bold()),53)
    for job in config['jobs']:
        data=job['data']
        chapter=data['chapter']
        fps=data['fps']
        dest=Path(job['file'])
        temp=dest.with_suffix('.part.mp4')
        if not preview:
            proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{w}x{h}','-r',str(fps),'-i','pipe:0',
              '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
              '-c:v','h264_nvenc','-preset','p5','-rc','vbr','-cq','16','-b:v','0','-g',str(fps*2),'-movflags','faststart',str(temp)],stdin=subprocess.PIPE)
        start=0
        try:
            for shot in data['shots']:
                frames=shot['frames']
                indices=range(frames) if not preview else [int(frames*p) for p in preview]
                for j in indices:
                    frame=start+j
                    cv.clear(0xff101733)
                    cv.save()
                    art.paint(cv,shot,j,frame,fps,data)
                    cv.restore()
                    q=next((q for q in data['cues'] if q['start']<=frame<q['end']),None)
                    if q:
                        text=q['text']
                        font.setSize(53)
                        if font.measureText(text)>1670: font.setSize(53*1670/font.measureText(text))
                        x=(1920-font.measureText(text))/2
                        for off,col in [(3,0xc000081c),(0,0xfffffbee)]:
                            cv.drawString(text,x,992+off,font,sk.Paint(AntiAlias=True,Color=col))
                    surface.flushAndSubmit()
                    if preview:
                        surface.makeImageSnapshot().save(str(dest/(shot['id']+'-'+str(j)+'.jpg')),sk.kJPEG,94)
                    else: proc.stdin.write(post(pixels,frame))
                start+=frames
        finally:
            if not preview:
                proc.stdin.close()
                status=proc.wait()
        if not preview:
            if status: raise RuntimeError('NVENC failed')
            os.replace(temp,dest)
            Path(str(dest)+'.json').write_text(json.dumps(dict(renderer=device,encoder='h264_nvenc',frames=start)))
            print(chapter['id'],start,flush=True)
if __name__=='__main__':main(sys.argv[1])
