const mentalHealthQuestions = [
  { id: "phq1", category: "depression", question: "Little interest or pleasure in doing things?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "phq2", category: "depression", question: "Feeling down, depressed, or hopeless?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "phq3", category: "depression", question: "Trouble falling or staying asleep, or sleeping too much?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "phq4", category: "depression", question: "Feeling tired or having little energy?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "phq5", category: "depression", question: "Poor appetite or overeating?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "phq6", category: "depression", question: "Feeling bad about yourself or that you are a failure?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "phq7", category: "depression", question: "Trouble concentrating on things?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "phq8", category: "depression", question: "Moving or speaking slowly, or being very restless?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "phq9", category: "depression", question: "Thoughts that you would be better off dead or hurting yourself?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "gad1", category: "anxiety", question: "Feeling nervous, anxious, or on edge?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "gad2", category: "anxiety", question: "Not being able to stop or control worrying?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "gad3", category: "anxiety", question: "Worrying too much about different things?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "gad4", category: "anxiety", question: "Trouble relaxing?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "gad5", category: "anxiety", question: "Being so restless that it is hard to sit still?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "gad6", category: "anxiety", question: "Becoming easily annoyed or irritable?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
  { id: "gad7", category: "anxiety", question: "Feeling afraid as if something awful might happen?", options: [{ label: "Not at all", value: 0 }, { label: "Several days", value: 1 }, { label: "More than half the days", value: 2 }, { label: "Nearly every day", value: 3 }] },
];

const scoreInterpretation = {
  depression: [
    { min: 0,  max: 4,  level: "Minimal",           color: "#22c55e", advice: "You are doing well! Keep maintaining healthy habits." },
    { min: 5,  max: 9,  level: "Mild",               color: "#84cc16", advice: "Some low mood noticed. Try light exercise and social connection." },
    { min: 10, max: 14, level: "Moderate",           color: "#f59e0b", advice: "Consider talking to a counselor or trusted person." },
    { min: 15, max: 19, level: "Moderately Severe",  color: "#f97316", advice: "Please consult a mental health professional soon." },
    { min: 20, max: 27, level: "Severe",             color: "#ef4444", advice: "Please seek immediate professional help. You matter." },
  ],
  anxiety: [
    { min: 0,  max: 4,  level: "Minimal",  color: "#22c55e", advice: "Anxiety levels are low. Great job managing stress!" },
    { min: 5,  max: 9,  level: "Mild",     color: "#84cc16", advice: "Mild anxiety. Try breathing exercises and mindfulness." },
    { min: 10, max: 14, level: "Moderate", color: "#f59e0b", advice: "Consider stress management techniques or counseling." },
    { min: 15, max: 21, level: "Severe",   color: "#ef4444", advice: "Please consult a mental health professional." },
  ],
};

const getInterpretation = (category, score) =>
  scoreInterpretation[category].find(r => score >= r.min && score <= r.max);

module.exports = { mentalHealthQuestions, scoreInterpretation, getInterpretation };