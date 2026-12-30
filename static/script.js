
const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");

const STORAGE_KEY = "collegeChatHistory";
const THEME_KEY = "collegeChatTheme";

// Get current time
function getCurrentTime() {
    return new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

// Dark Mode Function
const themeButton = document.getElementById("themeButton");

function updateTheme() {
    const isDark = document.body.classList.contains("dark-mode");

    themeButton.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
}

function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    }

    updateTheme();
}

themeButton.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem(
        THEME_KEY,
        isDark ? "dark" : "light"
    );

    updateTheme();
});

// Update feedback counts
function updateFeedbackSummary() {
    const messages = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    let helpful = 0;
    let notHelpful = 0;

    messages.forEach(function(message) {
        if (message.feedback === "Helpful") helpful++;
        if (message.feedback === "Not Helpful") notHelpful++;
    });

    document.getElementById("helpfulCount").textContent = helpful;
    document.getElementById("notHelpfulCount").textContent = notHelpful;
}

// Save chat history
function saveChatHistory() {
    const messages = [];

    const chatMessages = chatBox.querySelectorAll(
        ".user-message, .bot-message"
    );

    chatMessages.forEach(function(message) {
        const textElement = message.querySelector(".message-text");
        const timeElement = message.querySelector(".message-time");

        if (!textElement || !timeElement) return;

        messages.push({
            text: textElement.textContent,
            className: message.className,
            time: timeElement.textContent,
            feedback: message.dataset.feedback || ""
        });
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    updateFeedbackSummary();
}

// Add feedback buttons
function addFeedback(messageDiv) {
    const feedbackDiv = document.createElement("div");
    feedbackDiv.className = "feedback-buttons";

    const helpfulButton = document.createElement("button");
    helpfulButton.textContent = "👍 Helpful";

    const notHelpfulButton = document.createElement("button");
    notHelpfulButton.textContent = "👎 Not Helpful";

    feedbackDiv.appendChild(helpfulButton);
    feedbackDiv.appendChild(notHelpfulButton);
    messageDiv.appendChild(feedbackDiv);

    helpfulButton.addEventListener("click", function() {
        messageDiv.dataset.feedback = "Helpful";
        helpfulButton.textContent = "👍 Thank you!";
        helpfulButton.disabled = true;
        notHelpfulButton.disabled = true;
        saveChatHistory();
    });

    notHelpfulButton.addEventListener("click", function() {
        messageDiv.dataset.feedback = "Not Helpful";
        notHelpfulButton.textContent = "👎 Thank you!";
        helpfulButton.disabled = true;
        notHelpfulButton.disabled = true;
        saveChatHistory();
    });
}

// Add message with avatar
function addMessage(message, className) {
    const messageDiv = document.createElement("div");
    messageDiv.className = className;

    const avatar = document.createElement("span");
    avatar.className = "message-avatar";

    avatar.textContent =
        className === "bot-message" ? "🤖" : "👤";

    const textDiv = document.createElement("div");
    textDiv.className = "message-text";
    textDiv.textContent = message;

    const timeDiv = document.createElement("small");
    timeDiv.className = "message-time";
    timeDiv.textContent = getCurrentTime();

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(textDiv);
    messageDiv.appendChild(timeDiv);

    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    return messageDiv;
}

// Create typing animation
function showTypingAnimation() {
    const typingMessage = document.createElement("div");
    typingMessage.className = "bot-message typing-message";

    const avatar = document.createElement("span");
    avatar.className = "message-avatar";
    avatar.textContent = "🤖";

    const typingDiv = document.createElement("div");
    typingDiv.className = "typing-indicator";

    for (let i = 0; i < 3; i++) {
        const dot = document.createElement("span");
        typingDiv.appendChild(dot);
    }

    typingMessage.appendChild(avatar);
    typingMessage.appendChild(typingDiv);

    chatBox.appendChild(typingMessage);
    chatBox.scrollTop = chatBox.scrollHeight;

    return typingMessage;
}

// Welcome message
function showWelcomeMessage() {
    chatBox.innerHTML = "";

    addMessage(
        "Hello! Welcome to College FAQ Chatbot. How can I help you?",
        "bot-message"
    );
}

// Load chat history
function loadChatHistory() {
    const savedMessages = localStorage.getItem(STORAGE_KEY);

    if (savedMessages) {
        try {
            const messages = JSON.parse(savedMessages);
            chatBox.innerHTML = "";

            messages.forEach(function(message) {
                const messageDiv = addMessage(
                    message.text,
                    message.className
                );

                messageDiv.querySelector(".message-time").textContent =
                    message.time;

                if (
                    message.className === "bot-message" &&
                    message.text !==
                    "Hello! Welcome to College FAQ Chatbot. How can I help you?"
                ) {
                    if (message.feedback) {
                        messageDiv.dataset.feedback = message.feedback;

                        const feedbackDiv = document.createElement("div");
                        feedbackDiv.className = "feedback-buttons";

                        const feedbackText = document.createElement("small");

                        feedbackText.textContent =
                            message.feedback === "Helpful"
                            ? "👍 Thank you!"
                            : "👎 Thank you!";

                        feedbackDiv.appendChild(feedbackText);
                        messageDiv.appendChild(feedbackDiv);
                    } else {
                        addFeedback(messageDiv);
                    }
                }
            });
        }
        catch (error) {
            localStorage.removeItem(STORAGE_KEY);
            showWelcomeMessage();
        }
    } else {
        showWelcomeMessage();
    }

    updateFeedbackSummary();
}

// Download Chat Function
const downloadButton = document.getElementById("downloadButton");

downloadButton.addEventListener("click", function() {

    const messages = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (messages.length === 0) {
        alert("No chat history available to download!");
        return;
    }

    let chatText = "COLLEGE FAQ CHATBOT\n";
    chatText += "============================\n\n";

    messages.forEach(function(message) {

        const sender =
            message.className === "user-message"
            ? "You"
            : "Chatbot";

        chatText += sender + " (" + message.time + ")\n";
        chatText += message.text + "\n\n";

    });

    const file = new Blob(
        [chatText],
        { type: "text/plain;charset=utf-8" }
    );

    const link = document.createElement("a");

    link.href = URL.createObjectURL(file);
    link.download = "College_Chat_History.txt";

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);

});

// Send message
async function sendMessage() {
    const question = userInput.value.trim();

    if (question === "" || sendButton.disabled) {
        return;
    }

    addMessage(question, "user-message");
    saveChatHistory();

    userInput.value = "";
    sendButton.disabled = true;

    const typingMessage = showTypingAnimation();

    try {
        const response = await fetch("/get_answer", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question
            })
        });

        await new Promise(resolve => setTimeout(resolve, 1500));

        const data = await response.json();

        typingMessage.remove();

        if (!response.ok) {
            throw new Error(data.answer || "Request failed");
        }

        const botMessage = addMessage(data.answer, "bot-message");

        addFeedback(botMessage);
        saveChatHistory();

    }
    catch (error) {
        typingMessage.remove();

        addMessage(
            "Something went wrong. Please try again.",
            "bot-message"
        );

        saveChatHistory();
        console.log(error);
    }
    finally {
        sendButton.disabled = false;
        userInput.focus();
    }
}

// Send button
sendButton.addEventListener("click", sendMessage);

// Enter key
userInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        sendMessage();
    }
});

// Suggested Questions
const suggestionButtons = document.querySelectorAll(".suggestion-btn");

suggestionButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        userInput.value = button.textContent;
        sendMessage();
    });
});

// Clear Chat
const clearButton = document.getElementById("clearButton");

clearButton.addEventListener("click", function() {
    localStorage.removeItem(STORAGE_KEY);
    showWelcomeMessage();
    updateFeedbackSummary();
});

// Load saved messages and theme
loadChatHistory();
loadTheme();
