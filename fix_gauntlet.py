import re

with open('src/components/TacticalGauntlet/TacticalGauntlet.tsx', 'r') as f:
    content = f.read()

# Replace "{option.label}" inside the p tag with "{option.text}"
new_content = content.replace('"{option.label}"', '"{option.text}"')
# Wait, let's just make sure both occurance, the h5 title and the p tag... Wait
# h5 is: {option.label}
# p is: "{option.label}"

# Let's also check activeTacticOption.label
new_content = new_content.replace('"{activeTacticOption.label}"', '"{activeTacticOption.text}"')


with open('src/components/TacticalGauntlet/TacticalGauntlet.tsx', 'w') as f:
    f.write(new_content)
