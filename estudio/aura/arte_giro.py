"""Giro: antes de la revelación el personaje se ve HUMANO. Mismo encuadre que la imagen original, para que el corte al robot pegue."""
import sys
from serie_arte import *
H="Exactly the same image as the first reference: same camera, same framing, same composition, same pose, same clothes, same light, same background, same hairstyle. THE ONLY CHANGE: the accused is now an ordinary HUMAN man in his thirties, with natural warm human skin, very dark natural hair, normal brown human eyes, soft human wrinkles, normal human hands with fingernails. Absolutely no seams, no cracks, no panel lines, no metal, no porcelain, no robot parts anywhere. "
P="Same camera, same framing, same composition, same lighting and same background as the first reference. THE CHANGE: every robot is now an ordinary HUMAN prisoner, thin and tired, natural human skin, wearing the same ragged grey hooded poncho. Absolutely no robots, no metal bodies, no glowing eyes, no helmets anywhere. "
L=[("v_240","h02",("d02",),H+"Calm confident faint smile."),
("v_240","h01",("d01",),H+"The detective silhouette in hat stays identical."),
("v_240","h03",("d03",),H),("v_240","h04",("d04",),H+"His human hand rests on the green book."),("v_240","h05",("d05",),H),
("v_240","h07",("d07",),H+"The accused looks nervous now, a drop of sweat, caught. The detective silhouette stays identical."),
("v_rendija","p02",("r02",),P+"The hooded human prisoner sits on the floor seen from behind holding a small orange oil lantern that lights the giant lock."),
("v_rendija","p03",("r03",),P+"The arm coming out of the narrow slot is a thin HUMAN arm with a ragged grey sleeve and human fingers, leaving the glowing orange folder. No glowing eye inside the slot."),
("v_rendija","p04",("r04",),P+"Through the narrow gap between the concrete blocks, a wide open HUMAN eye with natural eyelid, eyelashes and brown iris lit by orange light looks straight at the viewer."),
("v_rendija","p05",("r05",),P+"Extreme close-up of ONE hooded human prisoner, face in shock and wonder, mouth slightly open; the right eye, placed exactly where the round lens was, is wide open and shines with reflected orange lantern light."),
("v_rendija","p06",("r06",),P+"In every cell and balcony small hooded human prisoners pass glowing orange folders to each other in long luminous chains. Human arms and hands."),
("v_rendija","p07",("r07",),P+"An army of hundreds of hooded human prisoners marching out through the broken wall toward the viewer, faces half hidden in the shadow of the hoods, each one carrying a small orange lantern.")]
if __name__=="__main__":
    S=[a for a in L if len(sys.argv)<2 or a[1] in sys.argv[1:]]
    with ThreadPoolExecutor(6) as x: print(list(x.map(lambda a:uno(*a),S)))
