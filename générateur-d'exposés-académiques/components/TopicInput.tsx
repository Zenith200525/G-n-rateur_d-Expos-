import React from 'react';

interface TopicInputProps {
  topic: string;
  setTopic: (topic: string) => void;
  onSubmit: (topic: string) => void;
  isLoading: boolean;
}

const TopicInput: React.FC<TopicInputProps> = ({ topic, setTopic, onSubmit, isLoading }) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(topic);
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="topic" className="block text-xl font-semibold text-gray-700 dark:text-gray-300 mb-3 text-center">
        Commencez ici
      </label>
      <textarea
        id="topic"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="Ex: L'impact de l'intelligence artificielle sur le marché du travail"
        className="w-full h-28 p-4 text-base bg-white/50 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition duration-200 resize-none shadow-inner"
        disabled={isLoading}
      />
      <div className="mt-4 flex justify-center">
        <button
          type="submit"
          disabled={isLoading || !topic.trim()}
          className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed dark:disabled:bg-gray-600 transition-all duration-300 transform hover:scale-105 disabled:scale-100"
        >
          {isLoading ? (
            'Génération en cours...'
          ) : (
            "Générer l'Exposé"
          )}
        </button>
      </div>
    </form>
  );
};

export default TopicInput;