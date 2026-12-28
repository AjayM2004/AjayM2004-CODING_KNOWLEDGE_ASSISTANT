// import { useState } from 'react';
// import Sidebar from './components/Sidebar';
// import MobileHeader from './components/MobileHeader';
// import ChatWindow from './components/ChatWindow';
// import ChatInput from './components/ChatInput';
// import { useBackendHealth } from './hooks/useBackendHealth';
// import { useChat } from './hooks/useChat';
// import { useTheme } from './hooks/useTheme';
// import './App.css';

// function App() {
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [theme, setTheme] = useTheme();
//   const { backendStatus, setBackendStatus, checkBackend } = useBackendHealth();
//   const {
//     messages,
//     isLoading,
//     errorMessage,
//     setErrorMessage,
//     sendMessage,
//     clearChat,
//   } = useChat(setBackendStatus);

//   const handleCheckHealth = async () => {
//     if (await checkBackend()) {
//       setErrorMessage('');
//     }
//   };

//   return (
//     <div className="app-layout" data-theme={theme}>
//       <Sidebar
//         onClearChat={clearChat}
//         theme={theme}
//         onToggleTheme={() =>
//           setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
//         }
//         hasMessages={messages.length > 0}
//         backendStatus={backendStatus}
//         onCheckHealth={handleCheckHealth}
//         isOpen={isSidebarOpen}
//         onClose={() => setIsSidebarOpen(false)}
//       />

//       <div className="chat-panel">
//         <MobileHeader
//           onOpenSidebar={() => setIsSidebarOpen(true)}
//           onClearChat={clearChat}
//           canClearChat={messages.length > 0}
//         />

//         <ChatWindow
//           messages={messages}
//           isLoading={isLoading}
//           errorMessage={errorMessage}
//           onDismissError={() => setErrorMessage('')}
//           onPromptClick={sendMessage}
//         />

//         <ChatInput onSendMessage={sendMessage} isLoading={isLoading} />
//       </div>
//     </div>
//   );
// }

// export default App;
import { useState } from 'react';
import Sidebar from './components/Sidebar';
import MobileHeader from './components/MobileHeader';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import DocumentManager from './components/DocumentManager';
import { useBackendHealth } from './hooks/useBackendHealth';
import { useChat } from './hooks/useChat';
import { useTheme } from './hooks/useTheme';
import './App.css';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDocumentsOpen, setIsDocumentsOpen] = useState(false);
  const [theme, setTheme] = useTheme();
  const { backendStatus, setBackendStatus, checkBackend } = useBackendHealth();
  const {
    messages,
    isLoading,
    errorMessage,
    setErrorMessage,
    sendMessage,
    clearChat,
  } = useChat(setBackendStatus);

  const handleCheckHealth = async () => {
    if (await checkBackend()) {
      setErrorMessage('');
    }
  };

  return (
    <div className="app-layout" data-theme={theme}>
      <Sidebar
        onClearChat={clearChat}
        onOpenDocuments={() => setIsDocumentsOpen(true)}
        theme={theme}
        onToggleTheme={() =>
          setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
        }
        hasMessages={messages.length > 0}
        backendStatus={backendStatus}
        onCheckHealth={handleCheckHealth}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="chat-panel">
        <MobileHeader
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onClearChat={clearChat}
          canClearChat={messages.length > 0}
        />

        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onDismissError={() => setErrorMessage('')}
          onPromptClick={sendMessage}
        />

        <ChatInput onSendMessage={sendMessage} isLoading={isLoading} />
      </div>

      {isDocumentsOpen && (
        <DocumentManager
          onClose={() => setIsDocumentsOpen(false)}
          onStatusChange={setBackendStatus}
        />
      )}
    </div>
  );
}

export default App;