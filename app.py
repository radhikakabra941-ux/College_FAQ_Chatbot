
from flask import Flask, render_template, request, jsonify
import re

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)

# College FAQ Questions and Answers
faqs = {

    "admission": {
        "keywords": ["admission", "apply", "application", "enroll", "registration"],
        "questions": [
            "How can I get admission in college?",
            "What is the admission process?",
            "How do I apply for admission?",
            "When does college registration start?"
        ],
        "answer": "For admission details, please contact the college admission department."
    },

    "fees": {
        "keywords": ["fee", "fees", "payment", "cost", "charges"],
        "questions": [
            "What are the college fees?",
            "How can I pay my fees?",
            "What is the fee structure?",
            "How much does the course cost?"
        ],
        "answer": "For fee details, please contact the college accounts department."
    },

    "courses": {
        "keywords": ["course", "courses", "program", "programs"],
        "questions": [
            "Which courses are available?",
            "What programs does the college offer?",
            "Tell me about college courses."
        ],
        "answer": "Our college offers different undergraduate and postgraduate courses."
    },

    "exam": {
        "keywords": ["exam", "examination", "test", "result"],
        "questions": [
            "When are the exams?",
            "Where can I check examination details?",
            "How can I check my results?",
            "Tell me about college tests."
        ],
        "answer": "For examination details, please check the college examination notice."
    },

    "attendance": {
        "keywords": ["attendance", "present", "absent"],
        "questions": [
            "How can I check my attendance?",
            "What are the attendance requirements?",
            "Where can I get attendance details?"
        ],
        "answer": "For attendance details, please contact your department."
    },

    "library": {
        "keywords": ["library", "books", "reading"],
        "questions": [
            "What are the library timings?",
            "How can I get a library membership?",
            "Are books available in the library?"
        ],
        "answer": "Please contact the college library for library timings and membership details."
    },

    "placement": {
        "keywords": ["placement", "job", "career", "company"],
        "questions": [
            "Does the college provide placements?",
            "How can I get placement information?",
            "Which companies visit the college?",
            "Where is the placement cell?"
        ],
        "answer": "For placement information, please contact the college placement cell."
    },

    "department": {
        "keywords": ["department", "faculty", "staff"],
        "questions": [
            "Where can I find department details?",
            "How can I contact faculty?",
            "Who should I contact for staff information?"
        ],
        "answer": "Please contact your college office for department-related information."
    },

    "holiday": {
        "keywords": ["holiday", "holidays", "vacation"],
        "questions": [
            "When is the next college holiday?",
            "What is the holiday schedule?",
            "Are there any upcoming vacations?"
        ],
        "answer": "Please check the official college notice for holiday updates."
    },

    "hostel": {
        "keywords": ["hostel", "accommodation", "room"],
        "questions": [
            "Does the college provide hostel facilities?",
            "How can I get a hostel room?",
            "Tell me about college accommodation."
        ],
        "answer": "For hostel facilities and room details, please contact the college hostel office."
    },

    "transport": {
        "keywords": ["transport", "bus", "vehicle"],
        "questions": [
            "Does the college provide bus facilities?",
            "What are the college transport facilities?",
            "How can I get bus information?"
        ],
        "answer": "For college bus and transport details, please contact the transport department."
    },

    "scholarship": {
        "keywords": ["scholarship", "financial aid"],
        "questions": [
            "How can I apply for a scholarship?",
            "Does the college provide financial aid?",
            "What are the scholarship details?"
        ],
        "answer": "For scholarship information, please contact the scholarship section."
    },

    "documents": {
        "keywords": ["documents", "certificate", "marksheet"],
        "questions": [
            "Which documents are required for admission?",
            "Do I need my marksheet for admission?",
            "What certificates are required?"
        ],
        "answer": "For admission document requirements, please contact the admission department."
    },

    "contact": {
        "keywords": ["contact", "phone", "email", "address"],
        "questions": [
            "How can I contact the college?",
            "What is the college phone number?",
            "Where is the college located?",
            "What is the college email address?"
        ],
        "answer": "Please visit the official college website for contact information."
    },

    "timing": {
        "keywords": ["timing", "timings", "schedule"],
        "questions": [
            "What are the college timings?",
            "When does college start?",
            "What is the daily college schedule?"
        ],
        "answer": "For college timings, please check your department timetable."
    },

    "sports": {
        "keywords": ["sports", "games", "playground"],
        "questions": [
            "Does the college have sports facilities?",
            "Are games available in college?",
            "Where is the college playground?"
        ],
        "answer": "For sports facilities, please contact the college sports department."
    }
}


# Prepare FAQ Questions for NLP
faq_questions = []
faq_answers = []

for category, details in faqs.items():
    for question in details["questions"]:
        faq_questions.append(question)
        faq_answers.append(details["answer"])


# NLP Text Vectorization
vectorizer = TfidfVectorizer(
    lowercase=True,
    stop_words="english"
)

faq_vectors = vectorizer.fit_transform(faq_questions)


# Home Page
@app.route("/")
def home():
    return render_template("index.html")


# Chatbot Answer API
@app.route("/get_answer", methods=["POST"])
def get_answer():

    data = request.get_json(silent=True) or {}

    question = data.get("question", "")

    if not isinstance(question, str):
        return jsonify({
            "answer": "Please enter a valid question."
        }), 400

    # Clean Question
    question = question.lower().strip()
    question = re.sub(r"\s+", " ", question)
    question = re.sub(r"[^\w\s]", "", question)

    # Empty Question Handling
    if not question:
        return jsonify({
            "answer": "Please enter a question."
        }), 400

    # Extract Words
    words = re.findall(r"\b\w+\b", question)

    # Greeting Responses
    if any(word in [
        "hello", "hi", "hii", "hiii",
        "hey", "heyy", "hlo"
    ] for word in words):

        answer = "Hello! Welcome to College FAQ Chatbot. How can I help you?"

    # Thank You Responses
    elif "thank" in words or "thanks" in words:

        answer = "You're welcome! Feel free to ask more questions."

    else:

        # NLP Text Vectorization
        question_vector = vectorizer.transform([question])

        # Calculate Similarity
        similarity_scores = cosine_similarity(
            question_vector,
            faq_vectors
        )

        # Find Most Similar FAQ
        best_match_index = similarity_scores.argmax()
        best_score = similarity_scores[0][best_match_index]

        # Similarity Threshold
        if best_score >= 0.20:

            answer = faq_answers[best_match_index]

        else:

            # Keyword Matching
            answer = "Sorry! I don't have an answer for this question yet."

            for category, details in faqs.items():

                if any(keyword in words for keyword in details["keywords"]):
                    answer = details["answer"]
                    break

    return jsonify({
        "answer": answer
    })


# Run Application
if __name__ == "__main__":
    app.run(debug=True)
