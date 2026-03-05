import sys, re
with open('src/lib/prompts.ts', 'r') as f: text = f.read()

old_str = r'''    "ask_director": {
      "description": "User asks a free-text question about what to say in a situation. Generate a useful phrase.",
      "output_schema": {
        "target_phrase": "The phrase in Target Language (CEFR-appropriate)",
        "pragmatic_translation": "What it actually means/conveys in ${sourceLanguage}",
        "native_perception": "How a native perceives someone saying this. In ${sourceLanguage}.",
        "intensity": 5
      }
    },'''

new_str = r'''    "ask_director": {
      "description": "User asks a free-text question about what to say in a situation. Generate a few possible scenarios of what the situation means, and tactics to respond. ALWAYS wrap it exactly as the schema.",
      "output_schema": {
        "question": "The question the user asked",
        "micro_situations": [
          {
            "scenario_setup": "A brief setup of what specific angle of the quimport sys, re
with o twith open('sr  
old_str = r'''    "ask_director": {
      "description":ppr      "description": "User asks a ,       "output_schema": {
        "target_phrase": "The phrase in Target Language (CEFR-appropriate)",
        "pr,
        "target_phrase"_p        "pragmatic_translation": "What it actually means/conveys in ${sourc          "native_perception": "How a native perceives someone saying this. In ${sourceL
         "intensity": 5
      }
    },'''

new_str = r'''    "ask_director": {
      "descriptionua      }
    },'''

ne      },ar
new_str"A       "description": "User asks a na      "output_schema": {
        "question": "The question the user asked",
        "micro_situations": [
          {
            "scenario_setup": "A brief setup of what specific angle of the quimport sys, re
wi a        "question": "Thpr        "micro_situations": [
          {
       d_          {
            " python3 -c "
import re
with open('src/lib/prompts.ts', 'r') as f: t = f.read()

s1 = '    \"ask_director\": {'
s2 = '      \"description\": \"User asks a free-text question about what to say in a situation. Generate a useful phrase.\",'
s3 = '      \"output_schema\": {'
s4 = '        \"target_phrase\": \"The phrase in Target Language (CEFR-appropriate)\",'
s5 = '        \"pragmatic_translation\": \"What it actually means/conveys in \${sourceLanguage}\",'
s6 = '        \"native_perception\": \"How a native perceives someone saying this. In \${sourceLanguage}.\",'
s7 = '        \"intensity\": 5'
s8 = '      }'
s9 = '    },'

old_s = s1 + '\n' + s2 + '\n' + s3 + '\n' + s4 + '\n' + s5 + '\n' + s6 + '\n' + s7 + '\n' + s8 + '\n' + s9

n2 = '      \"description\": \"User asks a free-text question about what to say in a situation. Generate a few possible scenarios of what the situation means, and tactics to respond. ALWAYS wrap it exactly as the schema.\",'
n4 = '        \"question\": \"The question the user asked\"import re
wi"mwith opeua
s1 = '    \"ask_director\": {'
s2 = '      \"descript": s2 = '      \"description\": fis3 = '      \"output_schema\": {'
s4 = '        \"target_phrase\": \"The phrase in Target Language (CEFR-appropriate)\",'
s5 (s4 = '        \"target_phrase\":\'s5 = '        \"pragmatic_translation\": \"What it actually means/conveys in \${source  s6 = '        \"native_perception\": \"How a native perceives someone saying this. In \${sourceLanass7 = '        \"intensity\": 5'
s8 = '      }'
s9 = '    },'

old_s = s1 + '\n' + s2 + '\n' + s3 + '\n' + s4\"s8 = '      }'
s9 = '    },'

ass9 = '    },'eL
old_s = s1 n  
n2 = '      \"description\": \"User asks a free-text question about what to say in a situation. Generate\",n4 = '        \"question\": \"The question the user asked\"import re
wi"mwith opeua
s1 = '    \"ask_director\": {'
s2 = '      \"descript": s2 = '      \"description\": fis3 = '      \"output_schema\": {'
s4 = '        \"ta +wi"mwith opeua
s1 = '    \"ask_director\": {'
s2 = '      \"descrip os1 = '    \"aprs2 = '      \"descript": s2 =(ts4 = '        \"tar bash -c "
cat << 'EOF' > fix.js
const fs = require('fs');

let text = fs.readFileSync('src/lib/prompts.ts', 'utf8');

const oldSchema = \`    \"ask_director\": {
      \"description\": \"User asks a free-text question about what to say in a situation. Generate a useful phrase.\",
      \"output_schema\": {
        \"target_phrase\": \"The phrase in Target Language (CEFR-appropriate)\",
        \"pragmatic_translation\": \"What it actually means/conveys in \${sourceLanguage}\",
        \"native_perception\": \"How a native perceives someone saying this. In \${sourceLanguage}.\",
        \"intensity\": 5
      }
    },\`;

const newSchema = \`    \"ask_director\": {
      \"description\": \"User asks a free-text question about what to say in a situation. Generate a few possible scenarios of what the situation means, and tactics to respond. ALWAYS wrap it exactly as the schema.\",
      \"output_schema\": {
        \"question\": \"The question the user asked\",
        \"micro_situations\": [
          {
      cat << 'Ececonst fs = require('ri
let text = fs.readFileSc a
const oldSchema = \`    \"ask_director\": {
      \"des         \"description\": \"User asks a free-io      \"output_schema\": {
        \"target_phrase\": \"The phrase in Target Language (CEFR-appropriate)\",
        \{
        \"target_phrase\"h_        \"pragmatic_translation\": \"What it actually means/conveys in \${sourc_p        \"native_perception\": \"How a native perceives someone saying this. In \${sourceLaer        \"intensity\": 5
      }
    },\`;

const newSchema = \`    \"ask_director\": {
      \"descrti      }
    },\`;

consa     }, p
const n so      \"description\": \"User asks a free-.\      \"output_schema\": {
        \"question\": \"The question the user asked\",
        \"micro_situations\": [
          {
      cat << 'Ececonst fs = require('ri
let text = fs.readFileSc a
const oldSchema = \`   em        \"question\": \"Tle        \"micro_situations\": [
          {
      catpr          {
      cat << 'Ecec python3 -c "
import sys
with open('src/lib/prompts.ts', 'r') as f:
    text = f.read()

import re
pattern = re.compile(r'\"ask_director\": \{\n[^\}]+?\"description\".+?intensity\": 5\n\s*\}\n\s*\},', re.DOTALL)
match = pattern.search(text)
if match:
    new_str = '''\"ask_director\": {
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
                \"target_phrase\": \"The phrase to uimport sys
w Lwith openCE    text = f.read()

import re
pattern = ra
import re
pattern"Lipattern anmatch = pattern.search(text)
if match:
    new_str = '''\"ask_director\": {
      \"description\": \"User asks soif match:
    new_str = '''ur    new_ge      \"description\": \"User asks k\      \"output_schema\": {
        \"question\": \"The question the user asked\",
        \"micro_situations\": [
          {
            \"scenario_setup\": \"A brief setup of what specific angle of the question thi]
        \"question\": \"Tom        \"micro_situations\": [
          {
         Re          {
            \"scenfo         echo "Ly8gaGVscGVyIHNjcmlwdApjb25zdCBmcyA9IHJlcXVpcmUoJ2ZzJyk7CmxldCB0ZXh0ID0gZnMucmVhZEZpbGVTeW5jKCdzcmMvbGliL3Byb21wdHMudHMnLCAndXRmOCcpOwpjb25zdCBvbGQgPSBgICAgImFza19kaXJlY3RvciI6IHsKICAgICAgImRlc2NyaXB0aW9uIjogIlVzZXIgYXNrcyBhIGZyZWUtdGV4dCBxdWVzdGlvbiBhYm91dCB3aGF0IHRvIHNheSBpbiBhIHNpdHVhdGlvbi4gR2VuZXJhdGUgYSB1c2VmdWwgcGhyYXNlLiIsCiAgICAgICJvdXRwdXRfc2NoZW1hIjogewogICAgICAgICJ0YXJnZXRfcGhyYXNlIjogIlRoZSBwaHJhc2UgaW4gVGFyZ2V0IExhbmd1YWdlIChDRUZSLWFwcHJvcHJpYXRlKSIsCiAgICAgICAgInByYWdtYXRpY190cmFuc2xhdGlvbiI6ICJXaGF0IGl0IGFjdHVhbGx5IG1lYW5zL2NvbnZleXMgaW4gJHtzb3VyY2VMYW5ndWFnZX0iLAogICAgICAgICJuYXRpdmVfcGVyY2VwdGlvbiI6ICJIb3cgYSBuYXRpdmUgcGVyY2VpdmVzIHNvbWVvbmUgc2F5aW5nIHRoaXMuIEluICR7c291cmNlTGFuZ3VhZ2V9LiIsCiAgICAgICAgImludGVuc2l0eSI6IDUKICAgICAgfQogICAgfSxgOwpjb25zdCBuZXdTdHIgPSBgICAgImFza19kaXJlY3RvciI6IHsKICAgICAgImRlc2NyaXB0aW9uIjogIlVzZXIgYXNrcyBhIGZyZWUtdGV4dCBxdWVzdGlvbiBhYm91dCB3aGF0IHRvIHNheSBpbiBhIHNpdHVhdGlvbi4gR2VuZXJhdGUgYSBmZXcgcG9zc2libGUgc2NlbmFyaW9zIG9mIHdoYXQgdGhlIHNpdHVhdGlvbiBtZWFucywgYW5kIHRhY3RpY3MgdG8gcmVzcG9uZC4gQUxXQVlTIHdyYXAgaXQgZXhhY3RseSBhcyB0aGUgc2NoZW1hLiIsCiAgICAgICJvdXRwdXRfc2NoZW1hIjogewogICAgICAgICJxdWVzdGlvbiI6ICJUaGUgcXVlc3Rpb24gdGhlIHVzZXIgYXNrZWQiLAogICAgICAgICJtaWNyb19zaXR1YXRpb25zIjogWwogICAgICAgICAgewogICAgICAgICAgICAic2NlbmFyaW9fc2V0dXAiOiAiQSBicmllZiBzZXR1cCBvZiB3aGF0IHNwZWNpZmljIGFuZ2xlIG9mIHRoZSBxdWVzdGlvbiB0aGlzIHNpdHVhdGlvbiB0YWNrbGVzIiwKICAgICAgICAgICAgIndheV90b19yZXNwb25kIjogIkEgc3R5bGlzdGljIGRlc2NyaXB0aW9uIG9mIHRoZSBhcHByb2FjaCAoZS5nLiAnVGhlIGRpcmVjdCBwb2xpdGUgd2F5JywgJ1RoZSBzdHJlZXQtc21hcnQgd2F5JykiLAogICAgICAgICAgICAidGFjdGljcyI6IFsKICAgICAgICAgICAgICB7CiAgICAgICAgICAgICAgICAiYXBwcm9hY2hfbmFtZSI6ICJUYWN0aWMgbmFtZSAoZS5nLiAnVGhlIEJsdW50IEhvbmVzdCBXYXknKSIsCiAgICAgICAgICAgICAgICAidGFyZ2V0X3BocmFzZSI6ICJUaGUgcGhyYXNlIHRvIHVzZSBpbiBUYXJnZXQgTGFuZ3VhZ2UgKENFRlItYXBwcm9wcmlhdGUpIiwKICAgICAgICAgICAgICAgICJsaXRlcmFsX3RyYW5zbGF0aW9uIjogIkxpdGVyYWwgdHJhbnNsYXRpb24gb2YgdGhlIHBocmFzZSBpbiAke3NvdXJjZUxhbmd1YWdlfSIsCiAgICAgICAgICAgICAgICAibmF0aXZlX3BlcmNlcHRpb24iOiAiSG93IGEgbmF0aXZlIHBlcmNlaXZlcyBzb21lb25lIHNheWluZyB0aGlzLiBJbiAke3NvdXJjZUxhbmd1YWdlfS4iLAogICAgICAgICAgICAgICAgImdyYW1tYXJfaGFjayI6ICJBIHNtYWxsIGdyYW1tYXIgdGlwIG1ha2luZyBpdCBzb3VuZCBuYXR1cmFsIiwKICAgICAgICAgICAgICAgICJpbnRlbnNpdHkiOiA1CiAgICAgICAgICAgICAgfQogICAgICAgICAgICBdCiAgICAgICAgICB9CiAgICAgICAgXQogICAgICB9CiAgICB9LGA7Cgp0ZXh0ID0gdGV4dC5yZXBsYWNlKG9sZCwgbmV3U3RyKTsKZnMud3JpdGVGaWxlU3luYygnc3JjL2xpYi9wcm9tcHRzLnRzJywgdGV4dCk7CmNvbnNvbGUubG9nKCdEb25lJyk7" | base64 --decode > run_fix.js && node run_fix.js
 echo "terminal test"
 EOF
 
