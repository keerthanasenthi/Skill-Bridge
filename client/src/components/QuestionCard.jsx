const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedOptionIndex,
  onSelectOption,
}) {
  if (!question) return null;

  return (
    <div className="card">
      <div className="flex-between" style={{ marginBottom: 12 }}>
        <span className="badge badge-neutral">
          Question {questionNumber} of {totalQuestions}
        </span>
        <div className="flex-row">
          <span className="badge badge-good">{question.topic}</span>
          <span className="badge badge-neutral">{question.difficulty}</span>
        </div>
      </div>

      <h3 style={{ fontSize: '1.12rem', lineHeight: 1.5, marginBottom: 6 }}>
        {question.questionText}
      </h3>

      <div className="option-list">
        {question.options.map((optionText, idx) => {
          const isSelected = selectedOptionIndex === idx;
          return (
            <button
              key={idx}
              type="button"
              className={`option-btn ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectOption(idx)}
            >
              <span className="option-letter">{OPTION_LETTERS[idx]}</span>
              <span>{optionText}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
