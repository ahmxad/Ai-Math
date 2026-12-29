"""Paths for the scripts of this folder."""
import glob,os
S=os.path.dirname(os.path.abspath(__file__))
P={p.split('/')[-1][:-5]:p for p in glob.glob('src/content/lessons/*/*.json')}
