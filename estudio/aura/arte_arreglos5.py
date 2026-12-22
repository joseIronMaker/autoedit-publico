from serie_arte import *
L=[("v_paz","g09c",("g11",),"Inside a ruined golden castle courtyard at dawn: one of the three warriors holds out a big ring of keys on its open palm to the other two, who stand close in front of it. All three wear exactly the SAME black and gold armor and white oval mask, same height. Petals and dust in golden light, solemn and tender."),
("v_paz","g10c",("g11",),"Final image: a gigantic black and gold samurai sword stuck in the ground in the LEFT foreground, wrapped by first green leaves; behind it on green grass the three warriors, all in exactly the SAME black and gold armor with white oval masks, stand calmly together with empty hands; far behind, a beautiful finished castle built of stone, steel and crystal at golden dawn, peaceful bright sky.")]
if __name__=="__main__":
    with ThreadPoolExecutor(2) as x: print(list(x.map(lambda a:uno(*a),L)))
    H=Image.new("RGB",(2*400,711))
    for i,(v,n,_,_) in enumerate(L): H.paste(Image.open(R/v/f"arte/{n}.png").resize((400,711)),(i*400,0))
    H.save(R/"rev/arreglos5.jpg",quality=90)
