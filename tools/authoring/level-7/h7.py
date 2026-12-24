"""Shared by the scripts of level 7."""
import sys,pathlib,subprocess; sys.path.insert(0,str(pathlib.Path(__file__).parents[1]/'level-6')); from h6 import *
U=Unit('papers','Papers')
HERE=pathlib.Path(__file__).parent; CACHE=HERE/'spoken.json'; SPOKEN=json.loads(CACHE.read_text()) if CACHE.exists() else {}
def spoken(latex):
    """The words of the app itself, so that picture and description always agree. One program answers all questions."""
    global SPEAKER
    if latex not in SPOKEN:
        if SPEAKER is None:
            f=pathlib.Path('node_modules/.speak.mts'); f.write_text("import {speak} from '../src/services/speech.ts'; import {createInterface} from 'node:readline'; for await (const l of createInterface({input:process.stdin})) console.log(speak(l));")
            SPEAKER=subprocess.Popen(['npx','tsx',str(f)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1)
        SPEAKER.stdin.write(latex+'\n'); SPEAKER.stdin.flush(); SPOKEN[latex]=SPEAKER.stdout.readline().strip(); assert SPOKEN[latex],latex; CACHE.write_text(json.dumps(SPOKEN,ensure_ascii=False,indent=1))
    return SPOKEN[latex]
SPEAKER=None
def spoken_lines(lines):
    # Lines that each change something of their own are separate; other lines are one long formula.
    own=len(lines)>1 and all('\\leftarrow' in l for l in lines)
    return '. Next line: '.join(spoken(l).strip(', ') for l in lines) if own else spoken(' '.join(lines))
def fm(*lines,letters=(),paper=None,note=''):
    whole=' '.join(lines); marked=re.search(r'\\boxed\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}',whole)
    alt=f'The formula: {spoken_lines(lines).strip(", ")}.'+(f' Marked is: {spoken(marked[1]).strip(", ")}.' if marked else '')+(' '+note if note else '')
    return V('equation',alt,lines=[{'latex':l} for l in lines],**({'letters':[{'latex':a,'meaning':b} for a,b in letters]} if letters else {}),**({'paper':paper} if paper else {}))
def paper(title,by,place,number): return {'title':title,'by':by,'place':place,'url':f'https://arxiv.org/abs/{number}'}
ATT=paper('Attention Is All You Need','Vaswani et al., 2017','equation (1)','1706.03762')
LORA3=paper('LoRA: Low-Rank Adaptation of Large Language Models','Hu et al., 2021','equation (3)','2106.09685')
LORA1={**LORA3,'place':'equation (1)'}
ADAM=paper('Adam: A Method for Stochastic Optimization','Kingma and Ba, 2014','algorithm 1','1412.6980')
DPO=paper('Direct Preference Optimization: Your Language Model is Secretly a Reward Model','Rafailov et al., 2023','equation (3)','2305.18290')
DDPM=paper('Denoising Diffusion Probabilistic Models','Ho et al., 2020','equation (14)','2006.11239')
def helped(text,step): return {**step,'help':text}
S010=nl('A number line from 0 to 10 without any dots.',0,10)
L01=nl('A number line from 0 to 1, with a number at every tenth. There are no dots.',0,1,tick=0.1)
N200=nl('A number line from 0 to 200, with a number at every fiftieth step. There are no dots.',0,200,tick=50)
