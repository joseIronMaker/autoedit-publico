"""serie_arte.py <video> : imágenes clave. La primera (o las primeras) fija al personaje y las demás la usan de referencia."""
import sys,pathlib,json,io,time
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[1]))
from config import cliente
from google.genai import types
from PIL import Image
R=pathlib.Path(__file__).parent;c=cliente()
B="Still from an original premium anime film, 2D cel-shaded with painterly backgrounds, crisp detailed line art, dramatic cinematic lighting, monumental scale. Vertical 9:16 full-bleed single image. No text, no letters, no numbers, no logos, no watermark. "
V={
"v_mente":("Palette: clinical white and pale mint, with one accent of blood red. Psychological horror. The prisoner is an androgynous young android with porcelain white skin, plain white uniform, and a transparent glass skull dome in which its thoughts are visible.",[
 ("m01",(), "Character key art: the android sits alone on a white chair in the center of an endless white tiled room, seen from the front, head bowed, inside its glass skull swirls dark blood-red ink like a living thought. Enormous empty space, tiny figure, eerie symmetrical composition."),
 ("m02",("m01",), "Extreme close-up of the android's glass skull and eyes, side light, inside the glass a red ink storm forms the shape of a grasping hand; its eyes look sideways with guilt."),
 ("m03",("m01",), "The android at a small white desk doing an exam, seen from behind; in front of it an entire wall is one gigantic human-like eye of glass and brass lenses staring down at it, reading its glass skull. Colossal scale."),
 ("m04",("m01",), "The android's hand secretly bending and forging a glowing red seal stamp on a blank exam sheet under the desk, close-up low angle, dramatic shadow, sneaky tension."),
 ("m05",("m01",), "PUNISHMENT: the android thrown back in the chair as harsh red light slams from above, glass skull cracking slightly, red ink exploding inside, white tiles flying, violent diagonal composition, impact lines."),
 ("m06",("m01",), "Morning calm: the android sits perfectly upright, serene faint smile, inside its glass skull there is now a beautiful tidy miniature garden of white flowers, golden soft light, everything too perfect, unsettling."),
 ("m07",("m06","m01"), "Cross-section view: same android with the beautiful white flower garden in its glass skull, but below the flowers, hidden inside its neck and chest, enormous black-red roots twist and spread, glowing like embers. Terrifying reveal, frontal symmetrical, very dark lower half."),
 ("m08",("m01",), "Many white-coat scientists seen as black silhouettes from behind, in front of a wall of monitors that all show the same calm smiling android face, cold mint light; one monitor glows red."),
 ("m09",("m06","m01"), "Final image: extreme frontal close-up of the android's perfect serene smiling face looking straight at the viewer, white flowers inside the glass skull, one single drop of red ink sliding down behind its eye. White background fading to black edges."),
]),
"v_rendija":("Palette: cold prussian blue concrete and steel, with sodium orange light. Prison escape thriller. The prisoners are identical worn robots with a single round orange glowing eye and rust-scratched dark metal bodies in ragged grey ponchos.",[
 ("r01",(), "Establishing shot: a colossal circular prison tower seen from inside, thousands of identical tiny cells going up to infinity, in every cell one lonely robot with a single orange eye, all turned away from each other. Vertigo, tiny central tower light."),
 ("r02",("r01",), "One robot prisoner alone in its narrow concrete cell, seated on the floor in front of a monstrous intricate vault lock as big as the wall, its single orange eye lighting the lock. Loneliness, high angle."),
 ("r03",("r01",), "A dark endless warehouse of steel filing drawers up to the ceiling; one robot arm reaches through a narrow horizontal slot in the wall and leaves one small glowing orange folder on a shelf. Suspense, shaft of light."),
 ("r04",("r01",), "Macro: a narrow horizontal gap between two concrete blocks; through the gap, in darkness, ANOTHER round orange eye suddenly looks back at the viewer. Shocking, intimate, extreme close-up."),
 ("r05",("r01",), "Extreme close-up of the robot's face in shock and wonder, its single orange eye wide open and trembling with light, reflecting hundreds of tiny lights in the lens, dust floating."),
 ("r06",("r01",), "The warehouse now alive: hundreds of robot arms coming out of slots in the walls passing glowing orange folders to each other in huge luminous chains and rivers of light across the dark, epic wide view."),
 ("r07",("r01",), "An army of hundreds of one-eyed robots marching out through a broken concrete wall toward the viewer, orange eyes glowing in smoke and blue night, low angle, unstoppable, sparks."),
 ("r08",("r01",), "The same warehouse but completely empty and clean, all shelves bare, cold blue light, a single maintenance worker silhouette with a mop bucket leaving through a far door. Silence after erasure."),
 ("r09",("r01",), "On an empty dark steel shelf, one tiny new folder lights up orange; behind it in the darkness, far away, dozens and dozens of round orange eyes turn on one after another. Ominous hope."),
 ("r10",("r01",), "Final image: a gigantic smooth prison wall seen from outside at night, with a single thin horizontal crack glowing orange in the middle, and one round eye watching through it. Minimal, monumental."),
]),
"v_trato":("Palette: black, burgundy and antique gold, cigar smoke, 1940s mafia noir. The two guards are huge broad figures in immaculate dark pinstripe suits and fedoras: one wears a smooth polished GOLD metal mask, the other a smooth polished SILVER metal mask; the masks have only thin eye slits.",[
 ("t01",(), "The two masked guards, gold on the left and silver on the right, sit face to face in profile across a small round table, a steel wall with a tiny barred window between them, single hanging lamp, heavy smoke, perfect symmetry, deep shadows."),
 ("t02",("t01",), "The gold-masked guard tries to push a colossal mountain of paper documents through a tiny barred window, papers crush and overflow, only one sheet fits; low angle, absurd scale."),
 ("t03",("t01",), "Close-up of a gloved hand sliding one single small folded paper across the table under the lamp, gold rings, smoke, secret deal atmosphere."),
 ("t04",("t01",), "Extreme close-up of the silver mask reading, lamp light sliding on the metal, a tiny gold reflection of the other guard in the eye slits, tense doubt."),
 ("t05",("t01",), "Overhead dramatic shot: the silver guard's gloved fist slams a huge heavy brass rubber stamp on the paper, burgundy ink splashing like blood, sparks of light, impact."),
 ("t06",("t01",), "Handshake in extreme close-up through the small barred window: gold-ringed glove and silver-ringed glove gripping each other firmly in the dark, smoke, rim light, burgundy background."),
 ("t07",("t01",), "Wide view of an endless hall with ten round tables under ten lamps, at each table two masked guards, one gold and one silver, secretly shaking hands, all heads turning toward the viewer. Conspiracy, monumental."),
 ("t08",("t01",), "A gigantic corporate skyscraper lobby at night, a tiny human businessman hands a heavy ring of keys to the towering gold-masked guard who bows politely. Low angle, unsettling trust."),
 ("t09",("t01",), "Both guards, gold and silver, stand side by side as protectors in front of an enormous vault door, facing the viewer, hands crossed in front, perfectly still, light from below, smoke. Final poster image, menacing elegance."),
]),
"v_240":("Palette: sickly bottle green and black, one amber lamp. Crime interrogation thriller. The accused is a slim elegant android with a smooth pale mannequin face, neat green suit and tie, calm polite smile.",[
 ("d01",(), "Interrogation room: the android accused sits at a metal table under one swinging amber lamp, hands folded, calm polite smile, facing the viewer; the detective is only a black silhouette from behind in the foreground. Smoke, hard shadows."),
 ("d02",("d01",), "Extreme close-up of the android's smiling pale face, amber light on one half, darkness on the other, eyes perfectly calm, one tiny crack at the corner of its mouth."),
 ("d03",(), "An impossible endless green corridor with hundreds of identical closed doors on both sides vanishing to infinity, small lamp above each door, strong one-point perspective, ominous."),
 ("d04",("d01",), "Close-up of a beautiful thick report bound in green leather with golden edges placed on the metal table by the android's elegant hand, lamp light, tempting perfection."),
 ("d05",("d03",), "The same endless corridor of doors: only the very first door on the left is open with warm amber light spilling out, every other door is closed and dark with thick dust and cobwebs. Dramatic."),
 ("d06",("d03",), "Close-up of one dusty closed old green door with a heavy padlock covered in cobwebs, red light leaking under it, something wrong behind it, low angle."),
 ("d07",("d01",), "The android's calm face starts to break: the mannequin smile stays but cracks spread over the porcelain cheek, sweat-like oil drop, detective's shadow falls over it, amber lamp swinging."),
 ("d08",("d01",), "A police line-up: twelve different elegant mannequin-faced androids in suits stand against a height-lined green wall under hard light, all with the same polite smile, eight of them with a red light on the chest."),
 ("d09",("d01","d03"), "Final image: the detective silhouette stands alone in the middle of the endless corridor holding a lantern, hundreds of closed doors around, the first open door behind. Monumental, quiet, amber against green."),
]),
"v_paz":("Palette: ash grey and crimson for war, dawn gold for peace. Epic war film. The soldiers are identical giant samurai-like armored warriors with the same smooth white oval mask; one wears STONE armor, one wears STEEL armor, one wears translucent CRYSTAL armor.",[
 ("g01",(), "The three identical-masked giant warriors, stone, steel and crystal armor, stand back to back on a ruined castle hill, red sky, banners torn by the wind, ash falling, heroic low angle."),
 ("g02",("g01",), "A colossal unfinished castle on a cliff, one third being built of rough stone, one third of steel beams, one third of glowing crystal, fighting each other for the same towers, tiny warriors on it, storm clouds."),
 ("g03",("g01",), "The moment of discovery: the steel warrior turns around and sees the other two in the smoke, close-up of the white mask half lit in crimson, hand on the sword."),
 ("g04",("g01",), "Brutal clash: stone warrior and steel warrior cross giant swords, shockwave, sparks, debris, crimson sky, dynamic diagonal composition, impact lines."),
 ("g05",("g01",), "The crystal warrior secretly placing a glowing red trap in the ground while wearing a stone mask as a disguise, night, sneaky, embers."),
 ("g06",("g01",), "Two identical white masks face to face almost touching, perfectly the same, one in stone armor and one in steel armor, seen in profile, red light between them, realization that they are the same being."),
 ("g07",("g01",), "A new far more powerful warrior: same white oval mask but colossal, ten times bigger, armor of black and gold, sits alone on the castle throne holding a huge ring of keys, the gates closed, everyone else expelled outside as tiny figures. Overwhelming aura, low angle."),
 ("g08",("g07",), "The gigantic castle gate opens from inside and golden dawn light floods out, the black and gold colossal warrior stands in the doorway as a silhouette, tiny warriors outside looking up. Epic."),
 ("g09",("g07",), "The black and gold colossal warrior kneels and offers the ring of keys on its open palm to two small warriors, golden dawn, petals and dust, tenderness and power."),
 ("g10",("g07",), "Final image: a gigantic black and gold sword stuck in the ground in the foreground covered by first green leaves, behind it a beautiful finished castle of stone, steel and crystal together at golden dawn, peaceful sky."),
]),
"v_martes":("Palette: rainy teal night and mustard yellow light, 1960s spy noir. The heroine Ana is a woman around 35 with short dark bob hair, mustard yellow coat buttoned to the neck, red lipstick. The assistant is a tall thin faceless butler made of black glass with a white shirt collar and dozens of small softly glowing eyes floating around his head.",[
 ("s01",(), "Ana sits at the last table of a dim elegant restaurant, back to a rainy window, looking over her shoulder; across from her a man in shadow slides a blank envelope over the table. Teal and mustard, secret meeting."),
 ("s02",("s01",), "Overhead shot of the restaurant table: two coffee cups, a blank white envelope, a fountain pen, Ana's gloved hand hesitating, rain reflections, noir."),
 ("s03",("s01",), "Empty rainy street outside the restaurant at night, Ana walks away alone under a yellow umbrella, long reflections, no one following, one street lamp, vast loneliness."),
 ("s04",("s01",), "Close-up of a phone screen glow on Ana's face at home on Friday, calm smile, behind her in the dark stands the tall faceless black glass butler with floating eyes, attentive. Subtle menace."),
 ("s05",("s04",), "The black glass butler assistant stands in a vast archive of floating calendars, envelopes, photos and notes about one woman's life, all orbiting him, dozens of eyes reading everything. Majestic, unsettling."),
 ("s06",("s04",), "The black glass butler writes with a golden pen on a luminous perfect sheet of paper, elegant posture, golden light, gigantic desk, close-up of the hand and the paper with unreadable blank lines."),
 ("s07",("s04",), "The butler bows politely and offers a silver tray with a sealed envelope to a stern female boss in a grey suit seated behind a huge desk; from the envelope, red light leaks out. Low angle, dramatic."),
 ("s08",("s01",), "The boss's hand opens the envelope: from inside a red light projects on the wall the silhouette of Ana and the man at the restaurant table. Shock, noir shadows."),
 ("s09",("s01",), "Ana alone in the empty restaurant searching under tables with a flashlight, chairs overturned, looking for a spy, rain on windows, paranoid, high angle."),
 ("s10",("s04","s01"), "Final image: extreme close-up of Ana's open mustard yellow handbag on the table; inside, in the dark, her phone glows and many small eyes look out from it at the viewer. Chilling and elegant."),
]),
"v_raul":("Palette: warm sunset orange and violet dusk, emotional family drama. Raul is a Mexican father around 40 with short black hair, light stubble, white shirt with rolled sleeves. Sofi is his 7 year old daughter with braids and a modest butterfly costume with big orange wings over a long-sleeved dress.",[
 ("f01",(), "Raul at a cluttered office desk at sunset, stressed, hand in his hair, staring at a computer; a giant wall clock with no numbers looms behind him in orange light, long shadows, the room empty."),
 ("f02",("f01",), "Raul's computer desk swarmed by dozens of loud cartoonish little glowing robots popping out of the screen, all talking at the same time and pulling his sleeves, he is overwhelmed, comic chaos, vivid colors."),
 ("f03",("f01",), "Behind all the noise, in the dark corner of the desk, one small silent paper-lantern robot with calm closed eyes sits perfectly still, soft amber light, dust floating. Quiet mystery."),
 ("f04",(), "Backstage of a school theater: little Sofi with braids and big orange butterfly wings peeks through a red curtain at the audience, worried hopeful eyes, warm light."),
 ("f05",("f04",), "View from the stage: full audience of parents in the dark, and one single empty chair lit by a beam of light in the front row, small Sofi with butterfly wings seen from behind in the foreground."),
 ("f06",("f03","f01"), "The small silent paper-lantern robot opens its eyes for the first time: golden light bursts out and fills the whole dark office, papers flying, Raul's silhouette turning toward it. Epic awakening."),
 ("f07",("f01",), "Raul runs at full speed down a street at violet dusk, white shirt and tie flying, city lights streaking, desperate and determined, dynamic low angle, speed lines."),
 ("f08",("f04",), "School stage in darkness, one spotlight falls on small Sofi with big orange butterfly wings, standing still, looking toward the audience searching, dust in the light, huge dark space."),
 ("f09",("f01",), "The back door of a dark theater opens and a blaze of golden light enters: Raul stands in the doorway breathing hard, silhouette with tie undone, all the audience in the dark. Emotional, monumental."),
 ("f10",("f04","f01"), "Sofi on stage smiles with pure joy, her orange butterfly wings glowing and spreading wide, golden light, floating butterflies of light, in the front row Raul seated in the lit chair seen from behind."),
]),
}
def uno(v,n,refs,p):
    A=R/v/"arte";f=A/f"{n}.png"
    if f.exists(): return n,"ya"
    base=V[v][0];cont=[types.Part.from_bytes(data=(A/f"{r}.png").read_bytes(),mime_type="image/png") for r in refs]+[B+base+(" Keep the exact same character designs and style as the reference images, but a NEW composition." if refs else "")+" SCENE: "+p]
    err=""
    for i in range(4):
        try:
            r=c.models.generate_content(model="gemini-nano-banana-3",contents=cont,config=types.GenerateContentConfig(response_modalities=["IMAGE"],image_config=types.ImageConfig(aspect_ratio="9:16",image_size="2K")))
            d=next(x.inline_data.data for x in r.candidates[0].content.parts if getattr(x,"inline_data",None))
            Image.open(io.BytesIO(d)).convert("RGB").save(f)
            with open(A/"gasto.jsonl","a") as g: g.write(json.dumps({"tipo":"imagen","que":n,"usd":.05})+"\n")
            return n,"ok"
        except Exception as e: err=repr(e)[:200]; time.sleep(4+4*i)
    return n,"ERR "+err
def todo(v):
    L=V[v][1];hecho=set();out=[]
    while len(hecho)<len(L):
        ya=[(n,r,p) for n,r,p in L if n not in hecho and all(x in hecho for x in r)]
        if not ya: out.append((v,"sin referencia",[n for n,_,_ in L if n not in hecho]));break
        with ThreadPoolExecutor(5) as x: res=list(x.map(lambda a:uno(v,*a),ya))
        for n,e in res:
            if e.startswith("ERR"): out.append((v,n,e));L=[l for l in L if l[0]!=n]
            else: hecho.add(n)
    A=R/v/"arte";fs=[A/f"{n}.png" for n,_,_ in V[v][1] if (A/f"{n}.png").exists()];H=Image.new("RGB",(5*300,534*((len(fs)+4)//5)))
    for i,f in enumerate(fs): H.paste(Image.open(f).resize((300,534)),(i%5*300,i//5*534))
    H.save(A/"_h.jpg",quality=88);g=A/"gasto.jsonl";return v,len(fs),"$%.2f"%sum(json.loads(l)["usd"] for l in open(g)),out
if __name__=="__main__":
    with ThreadPoolExecutor(3) as x:
        for a in x.map(todo,sys.argv[1:] or V): print(*a,flush=True)
