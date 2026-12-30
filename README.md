
# College FAQ Chatbot

## Project Description
College FAQ Chatbot is a web-based application designed to answer common college-related questions. It uses Natural Language Processing (NLP) to find relevant answers from predefined FAQs.

## Technologies Used
- Python
- Flask
- HTML
- CSS
- JavaScript
- Scikit-learn
- TF-IDF
- Cosine Similarity

## Features
- College FAQ question answering
- NLP-based question matching
- Greeting and thank-you responses
- Unknown question handling
- Chat history storage
- Clear chat option
- Dark mode
- Feedback system
- Suggested questions
- Typing animation
- Download chat history

## Project Structure
- app.py
- templates/index.html
- static/style.css
- static/script.js
- requirements.txt
- .gitignore

## Installation

1. Clone or download the project.
2. Open the project folder in VS Code.
3. Create a virtual environment:

   python -m venv venv

4. Activate it:

   .\venv\Scripts\Activate.ps1

5. Install dependencies:

   pip install -r requirements.txt

6. Run the application:

   python app.py

7. Open this URL in your browser:

   http://127.0.0.1:5000

## Working
1. The user enters a question.
2. The chatbot preprocesses the question.
3. TF-IDF converts the text into numerical vectors.
4. Cosine Similarity finds the closest matching FAQ.
5. The chatbot displays the corresponding answer.

## Conclusion
This project provides a simple and user-friendly way for students to get answers to frequently asked college-related questions.
## Project Screenshot

![College FAQ Chatbot](screenshots/chatbotss.png)