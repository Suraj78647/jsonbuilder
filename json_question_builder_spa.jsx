import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function JsonQuestionBuilderApp() {
  const [quizInfo, setQuizInfo] = useState({
    slug: "",
    name: "",
    category: "",
    description: "",
    keywords: "",
  });

  const [questionForm, setQuestionForm] = useState({
    q: "",
    options: "",
    a: "", // index (number)
    exp: "",
  });

  const [questions, setQuestions] = useState([]);

  const addQuestion = () => {
    if (!questionForm.q || !questionForm.options || questionForm.a === "") return;

    const newQuestion = {
      q: questionForm.q,
      options: questionForm.options.split(",").map(o => o.trim()),
      a: Number(questionForm.a),
      exp: questionForm.exp,
    };

    setQuestions(prev => [...prev, newQuestion]);
    setQuestionForm({ q: "", options: "", a: "", exp: "" });
  };

  const getSafeSlug = () => (quizInfo.slug || "quiz")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_.]/gi, "-")
      .replace(/-+/g, "-")
      .replace(/^[-_.]+|[-_.]+$/g, "");

  const downloadJSON = () => {
    if (questions.length === 0) return;

    const payload = {
      slug: quizInfo.slug,
      name: quizInfo.name,
      category: quizInfo.category,
      description: quizInfo.description,
      keywords: quizInfo.keywords,
      questions,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const safeSlug = getSafeSlug();
    const filename = `${safeSlug || "quiz"}.json`;

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // revoke after click to avoid blocking download in some browsers
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">JSON Question Builder</h1>
          <p className="text-sm text-slate-400">Create questions in JSON format</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-full bg-slate-700 text-sm">Total Questions: {questions.length}</div>
            <Button disabled={!getSafeSlug() || questions.length === 0} onClick={downloadJSON}>Download JSON</Button>
          </div>
          <div className="text-xs text-slate-400">Filename preview: <span className="text-slate-200">{(getSafeSlug() || "quiz") + ".json"}</span></div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel */}
        <Card className="bg-slate-900 border-slate-700 rounded-2xl shadow-lg">
          <CardContent className="p-4 space-y-4">
            <h2 className="font-semibold text-lg">Add New Question</h2>

            <Input placeholder="Slug (e.g., geography-world)" value={quizInfo.slug} onChange={e => setQuizInfo({ ...quizInfo, slug: e.target.value })} />
            <Input placeholder="Name" value={quizInfo.name} onChange={e => setQuizInfo({ ...quizInfo, name: e.target.value })} />
            <Input placeholder="Category" value={quizInfo.category} onChange={e => setQuizInfo({ ...quizInfo, category: e.target.value })} />
            <Textarea placeholder="Description" value={quizInfo.description} onChange={e => setQuizInfo({ ...quizInfo, description: e.target.value })} />
            <Input placeholder="Keywords (comma separated)" value={quizInfo.keywords} onChange={e => setQuizInfo({ ...quizInfo, keywords: e.target.value })} />

            <div className="border-t border-slate-700 pt-4 space-y-3">
              <Textarea placeholder="Question (shift+enter for line break)" value={questionForm.q} onChange={e => setQuestionForm({ ...questionForm, q: e.target.value })} />
              <Input placeholder="Options (comma separated)" value={questionForm.options} onChange={e => setQuestionForm({ ...questionForm, options: e.target.value })} />
              <Input placeholder="Correct Answer Index (e.g., 2)" value={questionForm.a} onChange={e => setQuestionForm({ ...questionForm, a: e.target.value })} />
              <Textarea placeholder="Explanation (optional)" value={questionForm.exp} onChange={e => setQuestionForm({ ...questionForm, exp: e.target.value })} />

              <Button className="w-full" disabled={!questionForm.q || !questionForm.options || questionForm.a === ""} onClick={addQuestion}>Add Question</Button>
            </div>
          </CardContent>
        </Card>

        {/* Right Panel */}
        <Card className="bg-slate-900 border-slate-700 rounded-2xl shadow-lg">
          <CardContent className="p-4">
            <h2 className="font-semibold text-lg mb-4">Questions List</h2>

            {questions.length === 0 && (
              <div className="text-center text-slate-400 py-16">
                No questions added yet<br />
                Add your first question from the left panel
              </div>
            )}

            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-800">
                  <div className="font-medium">Q{idx + 1}. {q.q}</div>
                  <ul className="text-sm text-slate-300 list-disc ml-5">
                    {q.options.map((o, i) => <li key={i}>{o}</li>)}
                  </ul>
                  <div className="text-xs text-emerald-400 mt-1">Correct Index: {q.a}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
