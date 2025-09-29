import React, { useState, useCallback } from 'react';
import { generateAcademicPresentation } from './services/geminiService';
import { exportToDocx, exportToPdf } from './services/exportService';
import TopicInput from './components/TopicInput';
import PresentationDisplay from './components/PresentationDisplay';
import ExportButtons from './components/ExportButtons';
import LoadingSpinner from './components/LoadingSpinner';
import { LogoIcon, PencilSquareIcon, CpuChipIcon, DocumentArrowDownIcon } from './components/Icons';

function App() {
  const [topic, setTopic] = useState<string>('');
  const [presentationMarkdown, setPresentationMarkdown] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGeneratePresentation = useCallback(async (currentTopic: string) => {
    if (!currentTopic.trim()) {
      setError('Veuillez entrer un sujet.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setPresentationMarkdown('');

    try {
      const markdown = await generateAcademicPresentation(currentTopic);
      setPresentationMarkdown(markdown);
    } catch (err) {
      console.error(err);
      setError("Une erreur est survenue lors de la génération de l'exposé. Vérifiez votre clé API et réessayez.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleExportDocx = useCallback(() => {
    if (presentationMarkdown) {
      exportToDocx(presentationMarkdown, topic);
    }
  }, [presentationMarkdown, topic]);

  const handleExportPdf = useCallback(() => {
    if (presentationMarkdown) {
      exportToPdf(presentationMarkdown, topic);
    }
  }, [presentationMarkdown, topic]);


  return (
    <div className="min-h-screen font-sans transition-colors duration-300">
       <header className="absolute top-0 left-0 right-0 p-4">
          <div className="container mx-auto flex items-center">
            <LogoIcon className="w-8 h-8 text-green-700 dark:text-green-400" />
            <span className="ml-2 text-xl font-semibold text-gray-700 dark:text-gray-300">Générateur d'Exposé</span>
          </div>
        </header>
        
      <main className="container mx-auto px-4 py-20 md:py-24">
        <section className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 dark:text-white mb-3">
            Générez des Exposés Académiques avec l'IA
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Transformez n'importe quel sujet en une présentation structurée et professionnelle, prête à être exportée.
          </p>
        </section>
        
        <section className="max-w-4xl mx-auto mb-12">
            <h2 className="text-2xl font-bold text-center text-gray-700 dark:text-gray-300 mb-8">Comment ça marche ?</h2>
            <div className="grid md:grid-cols-3 gap-8 text-center">
                <div className="flex flex-col items-center">
                    <div className="flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-full mb-4">
                       <PencilSquareIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800 dark:text-white">1. Entrez votre sujet</h3>
                    <p className="text-gray-600 dark:text-gray-400">Indiquez le thème de votre exposé.</p>
                </div>
                 <div className="flex flex-col items-center">
                    <div className="flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-full mb-4">
                       <CpuChipIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800 dark:text-white">2. L'IA rédige</h3>
                    <p className="text-gray-600 dark:text-gray-400">Notre IA génère une structure complète.</p>
                </div>
                 <div className="flex flex-col items-center">
                    <div className="flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-full mb-4">
                       <DocumentArrowDownIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800 dark:text-white">3. Exportez</h3>
                    <p className="text-gray-600 dark:text-gray-400">Téléchargez en DOCX ou PDF.</p>
                </div>
            </div>
        </section>

        <div className="max-w-4xl mx-auto bg-white/70 dark:bg-gray-800/70 backdrop-blur-lg rounded-2xl shadow-lg p-6 md:p-8 border border-gray-200 dark:border-gray-700">
          <TopicInput
            topic={topic}
            setTopic={setTopic}
            onSubmit={handleGeneratePresentation}
            isLoading={isLoading}
          />

          {error && (
            <div className="mt-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 rounded-lg">
              <p>{error}</p>
            </div>
          )}

          {isLoading && <LoadingSpinner />}
          
          {presentationMarkdown && !isLoading && (
            <div className="mt-8">
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Aperçu de l'Exposé</h2>
                  <ExportButtons
                      onExportDocx={handleExportDocx}
                      onExportPdf={handleExportPdf}
                      isDisabled={!presentationMarkdown || isLoading}
                  />
              </div>
              <PresentationDisplay markdownContent={presentationMarkdown} />
            </div>
          )}
        </div>
      </main>

      <footer className="text-center py-6 text-sm text-gray-500 dark:text-gray-400">
        <p>Propulsé par l'API Gemini.</p>
      </footer>
    </div>
  );
}

export default App;