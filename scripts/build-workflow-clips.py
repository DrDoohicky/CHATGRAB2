from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import subprocess,textwrap
root=Path(__file__).resolve().parent.parent;out=root/'public/media/workflow';tmp=Path('/tmp/chatgrab-clips');tmp.mkdir(exist_ok=True)
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
clips=[('import','Import a source',[('Bring your conversation','Choose a supported file, paste text, or try an accessible shared link.'),('Check before saving','Read the preview and warnings. Some messages or attachments may be missing.'),('Keep the original meaning','Save the messages you need, including the goals and reasons behind them.')]),('review','Review & Analyze',[('Choose what matters','Select the messages and questions you want to explore.'),('Prepare a ChatGPT review','Review what you will share, then copy the request into your own ChatGPT conversation.'),('Bring the response back','Check it against the original messages and save your source-linked review.')]),('export','Export & Recover',[('Prepare a complete backup','Save your browser-local library, reviews and original supporting files together.'),('Download and keep it safe','Your library does not automatically sync between devices. Store a private backup.'),('Restore when you need it','Open Export & Recover, choose your backup, review it and confirm the restore.')])]
script=['ChatGrab workflow mini explainers','\nThree separate captioned videos. Each is 18 seconds. Text below may also be used as narration. These are workflow illustrations, not recordings of completed actions.\n']
for slug,title,slides in clips:
 frames=[];script.append('\n'+title+'\n')
 for i,(heading,body) in enumerate(slides):
  im=Image.new('RGB',(960,540),'#edf4fb');d=ImageDraw.Draw(im)
  d.rounded_rectangle((28,26,932,514),radius=26,fill='white',outline='#cadceb',width=2)
  logo=Image.open(root/'public/images/chatgrab-companion-wordmark.png').convert('RGBA');logo.thumbnail((255,75));im.paste(logo,(58,50),logo)
  d.text((60,157),title.upper(),font=ImageFont.truetype(bold,22),fill='#0757c5')
  d.text((60,216),heading,font=ImageFont.truetype(bold,32),fill='#172b43')
  for j,line in enumerate(textwrap.wrap(body,52)):d.text((60,280+j*37),line,font=ImageFont.truetype(font,28),fill='#41556d')
  for n in range(3):d.rounded_rectangle((60+n*62,447,106+n*62,454),radius=3,fill='#0757c5' if n==i else '#dbe7f4')
  d.text((60,475),'Workflow guide · captions only',font=ImageFont.truetype(font,16),fill='#41556d')
  f=tmp/f'{slug}-{i}.png';im.save(f);frames.append(f);script.append(f'{i*6:02d}–{(i+1)*6:02d}s | {heading}\n{body}\n')
  if i==0:im.save(out/f'{slug}-poster.jpg',quality=86)
 listing=tmp/f'{slug}.txt';listing.write_text(''.join(f"file '{f}'\nduration 6\n" for f in frames)+f"file '{frames[-1]}'\n")
 subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(listing),'-t','18','-vf','fps=24,format=yuv420p','-c:v','libx264','-preset','fast','-crf','24','-movflags','+faststart',str(out/f'{slug}.mp4')],check=True)
 (out/f'{slug}.vtt').write_text('WEBVTT\n\n'+''.join(f'{i+1}\n00:00:{i*6:02d}.000 --> 00:00:{(i+1)*6:02d}.000\n{h}. {b}\n\n' for i,(h,b) in enumerate(slides)))
(root/'docs/video/workflow-mini-explainer-scripts.txt').write_text('\n'.join(script))
print('Created three 18-second captioned MP4s, posters, caption tracks and script.')
