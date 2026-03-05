import re

with open('src/lib/prompts.ts', 'r') as f:
    text = f.read()

old_schema = """    "ask_director": {
      "description": "User asks a free-text question about what to say in a situation. Generate a useful phrase.",
      "output_schema": {
        "target_phrase": "The phrase in Target Language (CEFR-appropriate)",
        "pragmatic_translation": "What it actually means/conveys in ${sourceLanguage}",
        "native_perception": "How a native perceives someone saying this. In ${sourceLanguage}.",
        "intensity": 5
      }
    },"""

new_schema = """    "ask_director": {
      "description": "User asks a free-text question about what to say in a situation. Generate a few possible scenarios of what the situation means, and tactics to respond. ALWAYS wrap it exactly as the schema.",
      "output_schema": {
        "question": "The question the user asked",
        "micro_situations": [
          {
            "scenario_setup": "A brief setup of what specific angimport re

with open('src/libti
with opes"    text = f.read()

old_schema = """    ti
old_schema = """ he       "description": "User asks a fry'      "output_schema": {
        "target_phrase": "The phrase in Target Language (CEFR-appropriate)",
        "pre         "target_phrase" W        "pragmatic_translation": "What it actually means/conveys in ${sourage        "native_perception": "How a native perceives someone saying this. In ${sourceLhe        "intensity": 5
      }
    },"""

new_schema = """    "ask_director": {
      "description      }
    },"""

neou    },gu
new_sch         "description": "User asks a frl       "output_schema": {
        "question": "The question the user asked",
        "micro_situations": [
          {
            "scenario_setup": "A brief setup of what specific angimport re

with open('src/libts        "question": "Thte        "micro_situations": [
    python3 -c "
import sys

with open('src/lib/prompts.ts', 'r') as f:
    text = f.read()

import re
old_schema = r'''    \"ask_director\": \{[\s\S]*?\},'''

new_schema = '''    \"ask_director\": {
      \"description\": \"User asks a free-text question about what to say in a situation. Generate a few possible scenarios of what the situation means, and tactics to respond. ALWAYS wrap it exactly as the schema.\",
      \"output_schema\": {
        \"question\": \"The question the user asked\",
        \"micro_situations\": [
          {
            \"scenario_setup\": \"A brief setup of what specific angle of the question this situation tackles\",
            \"way_to_respond\": \"A stylistic description of the approach (e.g. 'The direct polite way', 'The street-smart way')\",
            \"tactics\": [
              {
                \"approach_name\": \"Tactic name\",
                \"target_phrase\": \"The phrase to use in Target Language (CEFR-appropriate)\",
                \"literal_translation\": \"Liteimport sys

io
with opephr    text = f.read()

import re
old_schema  
import re
old_schionold_schew 
new_schema = '''    \"ask_director\": {
      \"descrngu      \"description\": \"User asks a fk\      \"output_schema\": {
        \"question\": \"The question the user asked\",
        \"micro_situations\": [
          {
            \"scenario_setup\": \"A brief setup of what specific angle of the question thili        \"question\": \"T
         \"micro_sit cat src/lib/prompts.ts | grep -n -A 10 'ask_director'
 EOF
