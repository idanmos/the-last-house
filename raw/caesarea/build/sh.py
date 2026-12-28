from PIL import Image
s=Image.new('RGB',(1800,1800))
for i in range(6): s.paste(Image.open(f'v{i+1}.png').resize((900,594)),((i%2)*900,(i//2)*600))
s.save('sh.png')
