import json,sys
v=sys.argv[1];D=json.load(open(f"src/{v}/duracion.json"))["dur"];n=int(sys.argv[2]);print(0,*[round(.6+i*(D-1.6)/(n-2),2) for i in range(n-1)])
