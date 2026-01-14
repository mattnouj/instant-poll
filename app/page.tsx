"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { collection, addDoc } from "firebase/firestore";
import { db } from "./lib/firebase";

export default function Home() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);

  const addOption = () => {
    if (options.length < 6) setOptions([...options, ""]);
  };

  const updateOption = (index: number, value: string) => {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
  };

  const createPoll = async () => {
    if (!question || options.some((o) => o.trim() === "")) {
      alert("Please fill in the question and all options");
      return;
    }

    try {
      const docRef = await addDoc(collection(db, "polls"), {
        question,
        options,
        votes: Array(options.length).fill(0),
        createdAt: Date.now(),
      });

      router.push(`/poll/${docRef.id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to create poll");
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-black p-4">
      <div className="bg-gray-900 p-6 rounded-xl shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-white text-center">
          Create a Poll
        </h1>

        <input
          className="w-full border border-gray-700 bg-gray-800 text-white p-2 rounded mb-4"
          placeholder="Poll question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        {options.map((option, idx) => (
          <input
            key={idx}
            className="w-full border border-gray-700 bg-gray-800 text-white p-2 rounded mb-2"
            placeholder={`Option ${idx + 1}`}
            value={option}
            onChange={(e) => updateOption(idx, e.target.value)}
          />
        ))}

        <button
          onClick={addOption}
          className="w-full bg-gray-700 text-white p-2 rounded mb-4 hover:bg-gray-600"
        >
          + Add option (max 6)
        </button>

        <button
          onClick={createPoll}
          className="w-full bg-blue-500 text-white p-2 rounded font-semibold hover:bg-blue-600"
        >
          Create Poll
        </button>
      </div>
    </main>
  );
}
