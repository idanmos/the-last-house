from PIL import Image,ImageOps
o=Image.new('L',(512*3,512))
for i,n in enumerate(['sandstone_blocks_05','sandstone_blocks_08','old_stone_wall']):o.paste(ImageOps.autocontrast(Image.open(n+'_disp.jpg').convert('L').resize((512,512),Image.LANCZOS),cutoff=1),(i*512,0))
o.save('height.webp',quality=82)
