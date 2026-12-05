(() => {
  'use strict';
  window.PostForge = window.PostForge || {};
  const STORAGE_KEY = 'postforge_workspace_v1';

  const SAMPLE_POST =
`Built a zero-backend log parser in Rust this weekend — and cut our triage time from 14 minutes to 9 seconds.

Most SIEM exports dump nested JSON that breaks standard 𝚐𝚛𝚎𝚙 pipelines during an incident.

Here is how I structured the fix:
▸ Streamed line-by-line with 𝚋𝚞𝚏𝚛𝚎𝚊𝚍𝚎𝚛 to keep RAM under 18 MB
▸ Normalized timestamps to UTC before indexing
▸ Added a 𝚌𝚘𝚗𝚏𝚒𝚐.𝚝𝚘𝚖𝚕 rule filter for noisy health-check events

𝗧𝗵𝗲 𝘁𝗮𝗸𝗲𝗮𝘄𝗮𝘆: Fast incident tooling does not need a cluster. A single static binary with clean defaults often beats a heavy dashboard.

#CyberSecurity #RustLang #AppSec #BuildInPublic`;

  const BLUEPRINTS = [
    {
      id: 'project',
      label: 'Project / Build',
      template:
`[Hook: What you built and the concrete problem or speed/quality gain]

The problem:
[Describe the specific bottleneck or gap you ran into]

What I built & tech stack:
▸ [Core component 1 + tool/language]
▸ [Core component 2 + architectural choice]
▸ [Concrete result or benchmark]

𝗧𝗵𝗲 𝘁𝗮𝗸𝗲𝗮𝘄𝗮𝘆: [One practical insight other builders can apply]

#SoftwareEngineering #BuildInPublic #WebDev`
    },
    {
      id: 'ctf',
      label: 'Cybersecurity / CTF',
      template:
`[Hook: The challenge, vulnerability class, or unexpected twist]

Context & challenge:
[Scope, environment, or lab objective without exposing sensitive targets]

Investigation & tools:
▸ [Initial enumeration or hypothesis]
▸ [Tools used in 𝙼𝚘𝚗𝚘𝚜𝚙𝚊𝚌𝚎 and what they revealed]
▸ [Root cause or exploitation path]

Teamwork / disclosure: [Credit teammates or note responsible disclosure]

𝗧𝗲𝗰𝗵𝗻𝗶𝗰𝗮𝗹 𝗹𝗲𝘀𝘀𝗼𝗻: [Defensive or investigative takeaway]

#CyberSecurity #InfoSec #AppSec #CTF`
    },
    {
      id: 'cert',
      label: 'Cert / Internship',
      template:
`[Hook: Completed X milestone — and what actually tested my skills]

Context:
[Program, duration, or focus area in plain terms]

Hands-on skills applied:
▸ [Practical skill or lab task 1]
▸ [Practical skill or lab task 2]

𝗣𝗿𝗮𝗰𝘁𝗶𝗰𝗮𝗹 𝘁𝗮𝗸𝗲𝗮𝘄𝗮𝘆: [What changed in how you work day-to-day]

#LearningInPublic #CareerGrowth #CyberSecurity`
    },
    {
      id: 'achievement',
      label: 'Achievement',
      template:
`[Hook: Concrete milestone without exaggeration]

Effort & context:
[What led up to this moment and who contributed]

Concrete outcome:
[Measurable result, ranking, or shipped deliverable]

𝗟𝗲𝘀𝘀𝗼𝗻 𝗹𝗲𝗮𝗿𝗻𝗲𝗱: [Grounded reflection others can use]

#Engineering #Milestone #Growth`
    },
    {
      id: 'learning',
      label: 'Learning Experience',
      template:
`[Hook: The mistake or assumption that broke something]

What happened:
[Brief context of the bug, misconfiguration, or wrong turn]

The discovery:
[What fixed it or what the docs missed]

𝗣𝗿𝗮𝗰𝘁𝗶𝗰𝗮𝗹 𝗹𝗲𝘀𝘀𝗼𝗻: [Clear rule of thumb for next time]

#SoftwareEngineering #Debugging #LessonsLearned`
    },
    {
      id: 'career',
      label: 'Career Update',
      template:
`[Hook: Clear, direct update on your next chapter]

Context:
[What you are wrapping up and what you are grateful for — specific people or teams]

Next step:
[Role, focus area, or what you are looking forward to building]

#CareerUpdate #SoftwareEngineering`
    },
    {
      id: 'educational',
      label: 'Educational Post',
      template:
`[Hook: A common misconception or high-leverage concept]

Core concept:
[Plain-English explanation in 1–2 sentences]

Clear breakdown:
▸ [Step or principle 1]
▸ [Step or principle 2]
▸ [Step or principle 3]

𝗔𝗰𝘁𝗶𝗼𝗻𝗮𝗯𝗹𝗲 𝘁𝗮𝗸𝗲𝗮𝘄𝗮𝘆: [What the reader can try today]

#TechTips #Engineering #CleanCode`
    },
    {
      id: 'personal',
      label: 'Personal Experience',
      template:
`[Hook: A real moment or honest observation from your week]

[Short, grounded story in 2–3 tight paragraphs]

[Quiet, honest reflection without forced motivation]

#Reflections #CareerJourney`
    }
  ];


  window.PostForge.STORAGE_KEY = STORAGE_KEY;
  window.PostForge.SAMPLE_POST = SAMPLE_POST;
  window.PostForge.BLUEPRINTS = BLUEPRINTS;
})();
