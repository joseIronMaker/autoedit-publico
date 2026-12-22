from serie_arte import *
L=[("v_paz","g11",("g07","g01"),"THREE identical colossal warriors side by side, all three wearing exactly the SAME black and gold armor with the same smooth white oval mask and the same size, entering through smoke and golden light into the ruined castle hill, heroic low angle, overwhelming aura. All three are perfect equals, no stone, no crystal."),
("v_paz","g08b",("g08","g11"),"The gigantic castle gate opens from inside and golden dawn light floods out: one black and gold armored warrior with white oval mask stands in the doorway holding a ring of keys; outside in the foreground, seen from behind, stand TWO equal warriors in the SAME black and gold armor and the SAME human scale, looking at him. Epic, symmetrical. Everybody has the same size."),
("v_paz","g09b",("g09","g11"),"One black and gold armored warrior with a white oval mask holds out a ring of keys on its open palm to TWO other warriors who are its perfect equals: SAME black and gold armor, SAME white oval mask, SAME height, standing close in front of it. Golden dawn, petals and dust, solemn and tender. Nobody is giant, nobody is tiny."),
("v_paz","g10b",("g10","g11"),"Final image: a gigantic black and gold sword stuck in the ground in the left foreground covered by first green leaves; behind it THREE equal warriors all in the SAME black and gold armor with white oval masks stand together calmly, arms relaxed; far behind, a beautiful finished castle of stone, steel and crystal together at golden dawn, peaceful sky."),
("v_martes","s07b",("s07",),"Exactly the same shot, camera, butler, tray, envelope and office as the reference, but the woman boss behind the desk is a COMPLETELY DIFFERENT PERSON from the heroine: around 60 years old, silver-white hair pulled back in a tight bun, round thin glasses, sharp cheekbones, wrinkles, dark green suit, no red lipstick, severe look."),
("v_raul","f07b",("f07",),"Raul, same man, same clothes, sprints at full speed through a parking garage at dusk toward his own small red car with its headlights on, car keys in his hand, tie flying, violet and orange light entering from outside, dynamic low angle, speed lines."),
("v_raul","f12",("f07",),"Seen through the windshield from the front: Raul, same man, same white shirt and loose tie, drives his small red car fast at dusk, both hands tight on the steering wheel, desperate and determined eyes, streaks of city lights reflected on the glass. Close shot, cinematic."),
("v_raul","f11",("f01",),"Close-up: Raul, same man, same white shirt, raises his left forearm and stares at his wristwatch with sudden realization, eyes wide, sunset orange light on his face, office blurred behind. The watch face has only two hands and no numbers."),
("v_raul","f10b",("f10",),"Exactly the same scene, same stage, same smiling girl with glowing butterfly wings, same Raul seen from behind in the front row, but now EVERY other seat around him is occupied: the rows are completely full of parents seen from behind in warm shadow. A packed theater.")]
if __name__=="__main__":
    with ThreadPoolExecutor(5) as x: print(list(x.map(lambda a:uno(*a),L)))
    H=Image.new("RGB",(9*220,391))
    for i,(v,n,_,_) in enumerate(L):
        f=R/v/f"arte/{n}.png"
        if f.exists(): H.paste(Image.open(f).resize((220,391)),(i*220,0))
    H.save(R/"rev/arreglos4.jpg",quality=92)
