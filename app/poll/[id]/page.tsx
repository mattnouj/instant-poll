"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { doc, updateDoc, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import Image from "next/image";

interface PollData {
  question: string;
  options: string[];
  votes: number[];
}

// Predefined colors for options (up to 6)
const optionColors = [
  "bg-blue-500",
  "bg-green-500",
  "bg-red-500",
  "bg-yellow-500",
  "bg-purple-500",
  "bg-pink-500",
];

// Helper: choose contrasting text color for readability
const getTextColor = (color: string) => {
  switch (color) {
    case "bg-yellow-500":
    case "bg-pink-500":
      return "text-black";
    default:
      return "text-white";
  }
};

export default function PollPage() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [poll, setPoll] = useState<PollData | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch poll and listen for live updates
  useEffect(() => {
    if (!id) return;
    const docRef = doc(db, "polls", id);

    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setPoll(docSnap.data() as PollData);
      } else {
        alert("Poll not found");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [id]);

  const vote = async (index: number) => {
    if (!poll || !id) return;

    const newVotes = [...poll.votes];
    newVotes[index] += 1;

    try {
      const docRef = doc(db, "polls", id);
      await updateDoc(docRef, { votes: newVotes });
    } catch (err) {
      console.error(err);
      alert("Failed to register vote");
    }
  };

  if (loading) return <p className="text-white text-center mt-10">Loading...</p>;
  if (!poll) return <p className="text-white text-center mt-10">Poll not found.</p>;

  const totalVotes = poll.votes.reduce((a, b) => a + b, 0);

  return (
    <main className="min-h-screen flex flex-col items-center bg-black p-4">
      <div className="bg-gray-900 p-6 rounded-xl shadow-md w-full max-w-md">

        {/* Banner */}
        <div className="mb-6 w-full h-48 relative rounded-xl overflow-hidden bg-gray-800">
          <Image
            src="/banner.png"
            alt="Poll Banner"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <h2 className="text-white text-2xl font-bold text-center px-4">
              {poll.question}
            </h2>
          </div>
        </div>

        {/* Voting options with animated colored bars and centered percentages */}
        <div className="flex flex-col gap-4">
          {poll.options.map((option, idx) => {
            const voteCount = poll.votes[idx];
            const percentage = totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0;
            const colorClass = optionColors[idx % optionColors.length];
            const textColorClass = getTextColor(colorClass);

            return (
              <div key={idx} className="relative w-full h-12 rounded overflow-hidden bg-gray-800">
                {/* Animated colored vote bar */}
                <div
                  className={`${colorClass} absolute top-0 left-0 h-full transition-all duration-500 ease-out`}
                  style={{ width: `${percentage}%` }}
                />

                {/* Option button (clickable) */}
                <button
                  onClick={() => vote(idx)}
                  className="relative w-full h-full z-10 flex items-center justify-between px-4 font-bold"
                >
                  <span className="text-white">{option}</span>
                  <span className={`${textColorClass} font-normal`}>
                    {voteCount} ({percentage.toFixed(1)}%)
                  </span>
                </button>

                {/* Percentage inside bar (centered) */}
                <div className="absolute inset-0 flex items-center justify-center z-0 pointer-events-none">
                  <span className={`${textColorClass} font-bold`}>
                    {percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Total votes */}
        <p className="mt-4 text-white font-bold text-center">
          Total Votes: {totalVotes}
        </p>
      </div>
    </main>
  );
}
