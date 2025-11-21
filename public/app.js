const { useState, useEffect, useRef } = React;

function ChatApp() {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [author, setAuthor] = useState('');
  const [connected, setConnected] = useState(false);
  const messagesEndRef = useRef(null);
  const eventSourceRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Set up SSE connection
  useEffect(() => {
    const eventSource = new EventSource('http://localhost:3001/events');
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      console.log('SSE connection opened');
      setConnected(true);
    };

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log('Received message:', data);

      setMessages(prev => [...prev, data]);
    };

    eventSource.onerror = (error) => {
      console.error('SSE error:', error);
      setConnected(false);
    };

    // Cleanup on unmount
    return () => {
      eventSource.close();
    };
  }, []);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    try {
      const response = await fetch('http://localhost:3001/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputMessage,
          author: author || 'Anonymous'
        })
      });

      if (response.ok) {
        setInputMessage('');
      } else {
        console.error('Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        SSE Chat Room
      </div>

      <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
        {connected ? '● Connected' : '○ Disconnected'}
      </div>

      <div className="messages-container">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`message ${msg.type === 'connected' ? 'system-message' : ''}`}
          >
            {msg.type === 'message' ? (
              <>
                <div className="message-author">{msg.author}</div>
                <div className="message-text">{msg.message}</div>
                <div className="message-time">{formatTime(msg.timestamp)}</div>
              </>
            ) : (
              <div className="message-text">{msg.message}</div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="input-container">
        <div className="input-row">
          <input
            type="text"
            placeholder="Your name..."
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            style={{ flex: '0 0 150px' }}
          />
        </div>
        <div className="input-row">
          <input
            type="text"
            placeholder="Type your message..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={!connected}
          />
          <button
            onClick={sendMessage}
            disabled={!connected || !inputMessage.trim()}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

// Render the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<ChatApp />);
