from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import subprocess,textwrap
root=Path(__file__).resolve().parent.parent;out=root/'public/media/workflow';tmp=Path('/tmp/chatgrab-clips');tmp.mkdir(exist_ok=True)
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
clips=[('import','Import a source',[('Bring your conversation','Choose a supported file, paste text, or try an accessible shared link.'),('Check before saving','Read the preview and warnings. Some messages or attachments may be missing.'),('Keep the original meaning','Save the messages you need, including the goals and reasons behind them.')]),('review','Review & Analyze',[('Choose what matters','Select the messages and questions you want to explore.'),('Prepare a ChatGPT review','Review what you will share, then copy the request into your own ChatGPT conversation.'),('Bring the response back','Check it against the original messages and save your source-linked review.')]),('export','Export & Recover',[('Prepare a complete backup','Save your browser-local library, reviews and original supporting files together.'),('Download and keep it safe','Your library does not automatically sync between devices. Store a private backup.'),('Restore when you need it','Open Export & Recover, choose your backup, review it and confirm the restore.')])]
script=['ChatGrab workflow mini explainers','\nThree separate captioned videos. Each is 18 seconds. Text below may also be used as narration. These are workflow illustrations, not recordings of completed actions.\n']
sheet=Image.open(root/'docs/branding/workflow/workflow-art-original.png').convert('RGB')
for panel,(slug,title,slides) in enumerate(clips):
 art=sheet.crop((round(panel*sheet.width/3),0,round((panel+1)*sheet.width/3),sheet.height))
 art.save(root/f'public/images/workflow/{slug}.webp',quality=90)
 frames=[];script.append('\n'+title+'\n')
 for i,(heading,body) in enumerate(slides):
  im=Image.new('RGB',(960,540),'#fff8ef');d=ImageDraw.Draw(im)
  visual=art.copy();visual.thumbnail((500,500));im.paste(visual,(450,20))
  logo=Image.open(root/'public/images/chatgrab-companion-wordmark.png').convert('RGBA');logo.thumbnail((255,75));im.paste(logo,(45,35),logo)
  d.text((45,145),title.upper(),font=ImageFont.truetype(bold,20),fill='#0757c5')
  y=198
  for line in textwrap.wrap(heading,23):
   d.text((45,y),line,font=ImageFont.truetype(bold,30),fill='#172b43');y+=39
  y+=20
  for line in textwrap.wrap(body,30):
   d.text((45,y),line,font=ImageFont.truetype(font,24),fill='#334a63');y+=34
  for n in range(3):d.rounded_rectangle((45+n*62,490,91+n*62,497),radius=3,fill='#0757c5' if n==i else '#dbe7f4')
  f=tmp/f'{slug}-{i}.png';im.save(f);frames.append(f);script.append(f'{i*6:02d}–{(i+1)*6:02d}s | {heading}\n{body}\n')
  if i==0:
   cover=Image.new('RGB',(960,540),'#fff8ef');cover_art=art.copy();cover_art.thumbnail((520,520));cover.paste(cover_art,(425,10));cd=ImageDraw.Draw(cover);cd.text((45,160),'CHATGRAB',font=ImageFont.truetype(bold,22),fill='#0757c5');cy=205
   for line in textwrap.wrap(title,15):cd.text((45,cy),line,font=ImageFont.truetype(bold,38),fill='#172b43');cy+=48
   cd.text((45,cy+25),'Watch the quick guide',font=ImageFont.truetype(font,23),fill='#334a63');cover.save(out/f'{slug}-poster.jpg',quality=90)
 listing=tmp/f'{slug}.txt';listing.write_text(''.join(f"file '{f}'\nduration 6\n" for f in frames)+f"file '{frames[-1]}'\n")
 subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(listing),'-t','18','-vf',"fps=24,zoompan=z='1.01+0.000015*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=960x540:fps=24,format=yuv420p",'-c:v','libx264','-preset','fast','-crf','24','-movflags','+faststart',str(out/f'{slug}.mp4')],check=True)
 (out/f'{slug}.vtt').write_text('WEBVTT\n\n'+''.join(f'{i+1}\n00:00:{i*6:02d}.000 --> 00:00:{(i+1)*6:02d}.000\n{h}. {b}\n\n' for i,(h,b) in enumerate(slides)))
(root/'docs/video/workflow-mini-explainer-scripts.txt').write_text('\n'.join(script))
print('Created three 18-second captioned MP4s, posters, caption tracks and script.')
