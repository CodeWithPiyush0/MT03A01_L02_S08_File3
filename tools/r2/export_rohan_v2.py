"""Package newly illustrated Rohan v2 assets. No lesson files are changed."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, zipfile

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/"output/rohan-v2"
ASSETS=OUT/"assets"
ASSETS.mkdir(parents=True,exist_ok=True)
SOURCE=Path("C:/Users/ASUS/.codex/generated_images/01a28d1a-573c-7792-aac4-c0592e1f115c")
SPECS={
 "character_full":("exec-754a8783-3d6e-468d-b229-50689c387d5e.png",(768,1536),"Full-body design reference"),
 "head_neutral":("exec-911ed07f-63a1-4256-b820-614804747bcf.png",(512,640),"Friendly head, with neck"),
 "head_happy":("exec-d27a8456-09d3-4576-9fb9-d4f7ea38b9ae.png",(512,640),"Happy head, with neck"),
 "head_oops":("exec-5c718773-e46c-4183-9cba-8e1f7533a9d8.png",(512,640),"Oops head, with neck"),
 "body":("exec-836db338-55eb-46bd-bd4e-6326389b6e6a.png",(512,896),"Torso and shorts, no sleeves"),
 "upper_arm":("exec-d64c6749-187c-4eac-87b3-9746554c4bc5.png",(256,640),"Sleeve and upper arm"),
 "forearm":("exec-c9e52836-bf09-4fe2-add1-c586c73f1fee.png",(224,640),"Elbow-to-wrist forearm"),
 "hand_hold":("exec-03e19bfa-5239-4247-8556-09a036072c7e.png",(256,320),"Loose gripping hand"),
 "hand_open":("exec-c142a907-860d-4b7a-a0f7-c520e616af89.png",(320,384),"Open waving hand"),
 "thigh":("exec-2d0e931f-b2ab-40e6-8449-5ad73e3cd2a4.png",(256,640),"Upper leg; top hidden by shorts"),
 "shin":("exec-6bccd0ed-956b-4d77-9cc3-ee7e2497479c.png",(224,640),"Knee-to-ankle lower leg"),
 "shoe":("exec-4e5e0463-cd60-4918-9212-82afeea0b6cd.png",(512,320),"Right-facing sneaker"),
}
LANCZOS=Image.Resampling.LANCZOS
opened={name:Image.open(SOURCE/f).convert("RGBA") for name,(f,_,_) in SPECS.items()}
boxes={name:im.getchannel("A").point(lambda v:255 if v>=128 else 0).getbbox() for name,im in opened.items()}
head_names=["head_neutral","head_happy","head_oops"]
head_box=(min(boxes[n][0] for n in head_names),min(boxes[n][1] for n in head_names),
          max(boxes[n][2] for n in head_names),max(boxes[n][3] for n in head_names))
records=[]
for name,(filename,size,description) in SPECS.items():
    crop=head_box if name in head_names else boxes[name]
    im=opened[name].crop(crop)
    # Technical alpha export: eliminate transparent generation specks; preserve clean edges.
    im.putalpha(im.getchannel("A").point(lambda v:0 if v<128 else 255 if v>=240 else v))
    scale=min((size[0]-48)/im.width,(size[1]-48)/im.height)
    content_size=(round(im.width*scale),round(im.height*scale))
    im=im.resize(content_size,LANCZOS)
    im.putalpha(im.getchannel("A").point(lambda v:0 if v<8 else v))
    offset=((size[0]-im.width)//2,(size[1]-im.height)//2)
    canvas=Image.new("RGBA",size)
    canvas.paste(im,offset)
    png=ASSETS/(name+".png")
    webp=ASSETS/(name+".webp")
    canvas.save(png,optimize=True)
    canvas.save(webp,"WEBP",quality=90,method=6,exact=True)
    for path in [png,webp]:
        check=Image.open(path)
        assert check.size==size and check.mode=="RGBA",name
        a=check.getchannel("A")
        assert a.getextrema()==(0,255),name
        assert a.crop((0,0,size[0],12)).getextrema()==(0,0),name
        assert a.crop((0,size[1]-12,size[0],size[1])).getextrema()==(0,0),name
    records.append(dict(name=name,description=description,width=size[0],height=size[1],
        png=png.relative_to(OUT).as_posix(),webp=webp.relative_to(OUT).as_posix(),
        source=filename,source_content_box=crop,export_content_size=content_size,
        export_offset=offset,scale=scale,png_bytes=png.stat().st_size,webp_bytes=webp.stat().st_size))
(OUT/"manifest.json").write_text(json.dumps(dict(generator="Built-in image_gen",status="artwork; new articulated rig integration required",assets=records),indent=2),encoding="utf8")
font_dir=Path("C:/Windows/Fonts")
regular=ImageFont.truetype(str(font_dir/"arial.ttf"),23)
small=ImageFont.truetype(str(font_dir/"arial.ttf"),20)
bold=ImageFont.truetype(str(font_dir/"arialbd.ttf"),32)
preview=Image.new("RGB",(1600,1160),"#F1F4F8")
draw=ImageDraw.Draw(preview)
draw.text((38,24),"Rohan v2 — 2D character assets",font=bold,fill="#203953")
def paste(name,x,y,w,h):
    im=Image.open(ASSETS/(name+".png")).convert("RGBA")
    box=im.getchannel("A").getbbox()
    im=im.crop(box);im.thumbnail((w,h),LANCZOS)
    preview.paste(im,(x+(w-im.width)//2,y+(h-im.height)//2),im)
paste("character_full",30,90,470,985)
draw.text((95,1090),"Full character reference",font=regular,fill="#203953")
for name,label,x in [("head_neutral","Friendly",560),("head_happy","Happy",900),("head_oops","Oops",1240)]:
    paste(name,x,85,300,300);draw.text((x+90,395),label,font=regular,fill="#203953")
part_names=["body","upper_arm","forearm","hand_hold","hand_open","thigh","shin","shoe"]
for i,name in enumerate(part_names):
    x=535+(i%4)*260;y=465+(i//4)*325
    draw.rounded_rectangle((x,y,x+245,y+305),radius=16,fill="#FFFFFF")
    paste(name,x+15,y+16,215,245)
    draw.text((x+15,y+270),name.replace("_"," ").title(),font=small,fill="#203953")
preview.save(OUT/"preview.png",optimize=True)
print(json.dumps(dict(assets=len(records),png_bytes=sum(r["png_bytes"] for r in records),webp_bytes=sum(r["webp_bytes"] for r in records))))
