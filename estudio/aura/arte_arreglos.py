"""Imágenes corregidas tras la crítica (se guardan con otro nombre; la original se queda)."""
from serie_arte import *
V["v_siete_minutos"]=("",[])
L=[("v_trato","t01b",("t01",),"Symmetrical cutaway view of TWO SEPARATE ROOMS divided by a massive thick riveted steel wall that runs from floor to ceiling exactly in the vertical center of the image. The gold-masked guard sits alone in the left room at his own small table, the silver-masked guard sits alone in the right room at his own small table; they CANNOT reach each other. In the wall, at table height, only one tiny barred slot connects both rooms. One lamp hanging in each room, heavy smoke. The wall clearly separates them."),
("v_trato","t03b",("t01","t03"),"Close-up of a black gloved hand with gold rings pushing one single small folded paper through a tiny narrow barred slot in a massive riveted steel wall, lamp light on the paper, smoke, secret deal atmosphere. Only a wall and the slot, no shared table, only one hand."),
("v_rendija","r01b",("r01",),"Establishing shot from inside a colossal circular prison tower going up to infinity: thousands of COMPLETELY SEALED narrow cells, each closed by a solid heavy steel door with no balcony, and each door has only one tiny round porthole through which a single round orange eye glows. Nobody can see anybody else. No robot is outside, no open cells, no railings with robots. Vertigo, cold blue concrete, tiny central tower light."),
("v_mente","m04b",("m04","m01"),"Exactly the same shot, camera and composition as the first reference image, but the android's hands are SMOOTH PORCELAIN WHITE SKIN hands with normal human-like fingers, no mechanical joints, no metal, exactly like its face and like the hands in the second reference."),
("v_mente","m08b",("m08","m06"),"Exactly the same shot, camera, silhouettes and wall of monitors as the first reference image, but on EVERY monitor the android's glass skull contains the calm tidy garden of white flowers and green moss from the second reference, never a red brain. All faces calm with a faint smile. Cold mint light."),
("v_siete_minutos","n07b",("n07",),"Exactly the same image, same camera, same composition, same character, same keyboard and hand. The ONLY change: the irises of both eyes glow warm AMBER GOLD instead of green or teal. Everything else stays identical, including the jade earrings and teal feathers.")]
if __name__=="__main__":
    with ThreadPoolExecutor(6) as x: print(list(x.map(lambda a:uno(*a),L)))
    H=Image.new("RGB",(6*320,569))
    for i,(v,n,_,_) in enumerate(L):
        f=R/v/f"arte/{n}.png"
        if f.exists(): H.paste(Image.open(f).resize((320,569)),(i*320,0))
    H.save(R/"rev/arreglos.jpg",quality=90)
