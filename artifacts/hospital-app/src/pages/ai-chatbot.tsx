import { useState, useRef, useEffect } from "react";
import { 
  useListOpenaiConversations, 
  useCreateOpenaiConversation, 
  useListOpenaiMessages,
  getListOpenaiConversationsQueryKey,
  getListOpenaiMessagesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, MessageSquare, Send, Bot, User, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { clsx } from "clsx";

export default function Chatbot() {
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedResponse, setStreamedResponse] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const queryClient = useQueryClient();
  const { data: conversations, isLoading: convLoading } = useListOpenaiConversations();
  const createConv = useCreateOpenaiConversation();
  
  const { data: messages, isLoading: messagesLoading } = useListOpenaiMessages(activeConvId || 0, {
    query: { enabled: !!activeConvId, queryKey: getListOpenaiMessagesQueryKey(activeConvId || 0) }
  });

  // Auto-select first conversation if none selected
  useEffect(() => {
    if (conversations?.length && !activeConvId) {
      setActiveConvId(conversations[0].id);
    }
  }, [conversations, activeConvId]);

  // Scroll to bottom of messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamedResponse]);

  const handleNewChat = () => {
    createConv.mutate(
      { data: { title: "New Consultation" } },
      {
        onSuccess: (newConv) => {
          queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
          setActiveConvId(newConv.id);
        }
      }
    );
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeConvId || isStreaming) return;

    const userMessage = input.trim();
    setInput("");
    setIsStreaming(true);
    setStreamedResponse("");

    // Optimistically add user message to cache
    const queryKey = getListOpenaiMessagesQueryKey(activeConvId);
    const prevMessages = queryClient.getQueryData(queryKey) as any[] || [];
    const optimisticMessage = { id: Date.now(), role: "user", content: userMessage, createdAt: new Date().toISOString() };
    queryClient.setQueryData(queryKey, [...prevMessages, optimisticMessage]);

    try {
      const response = await fetch(`/api/openai/conversations/${activeConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMessage }),
      });

      if (!response.body) throw new Error("No response body");
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      
      let done = false;
      let fullText = "";

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');
          
          for (const line of lines) {
            if (line.startsWith('data: ') && line !== 'data: [DONE]') {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  fullText += data.content;
                  setStreamedResponse(fullText);
                }
              } catch (e) {
                console.error("Error parsing SSE:", e);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Streaming error:", error);
    } finally {
      setIsStreaming(false);
      setStreamedResponse("");
      queryClient.invalidateQueries({ queryKey });
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6">
      {/* Sidebar for conversations */}
      <Card className="w-full md:w-80 border-border/50 shadow-sm flex flex-col h-full bg-card/50 backdrop-blur-sm shrink-0">
        <div className="p-4 border-b border-border/40">
          <Button onClick={handleNewChat} className="w-full gap-2" variant="default" disabled={createConv.isPending}>
            {createConv.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            New Consultation
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {convLoading ? (
              Array(4).fill(0).map((_, i) => <div key={i} className="h-12 bg-muted/50 rounded-lg animate-pulse m-2" />)
            ) : conversations?.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center p-4">No conversations yet.</p>
            ) : (
              conversations?.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={clsx(
                    "w-full text-left px-3 py-3 rounded-lg flex flex-col gap-1 transition-all",
                    activeConvId === conv.id 
                      ? "bg-primary/10 text-primary" 
                      : "hover:bg-muted text-foreground"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 opacity-70" />
                    <span className="font-medium text-sm truncate flex-1">{conv.title}</span>
                  </div>
                  <span className="text-[10px] opacity-60 ml-6">
                    {format(new Date(conv.createdAt), 'MMM d, h:mm a')}
                  </span>
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      </Card>

      {/* Chat Area */}
      <Card className="flex-1 border-border/50 shadow-sm flex flex-col h-full bg-card overflow-hidden">
        {activeConvId ? (
          <>
            <div className="p-4 border-b border-border/40 bg-muted/20 flex items-center gap-3">
              <div className="bg-primary/20 p-2 rounded-lg text-primary">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold text-foreground leading-none">Clinical Assistant</h2>
                <p className="text-xs text-muted-foreground mt-1">Powered by NovaHealth AI</p>
              </div>
            </div>
            
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
              {messagesLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : messages?.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-60">
                  <Bot className="h-16 w-16 mb-4" />
                  <p>Start a clinical consultation</p>
                </div>
              ) : (
                <>
                  {messages?.map((msg, i) => (
                    <motion.div 
                      key={msg.id || i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={clsx(
                        "flex gap-4 max-w-[85%]",
                        msg.role === "user" ? "ml-auto flex-row-reverse" : ""
                      )}
                    >
                      <div className={clsx(
                        "shrink-0 h-8 w-8 rounded-full flex items-center justify-center",
                        msg.role === "user" ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground"
                      )}>
                        {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                      </div>
                      <div className={clsx(
                        "rounded-2xl px-4 py-3 text-sm",
                        msg.role === "user" 
                          ? "bg-primary text-primary-foreground rounded-tr-sm" 
                          : "bg-muted/50 text-foreground border border-border/50 rounded-tl-sm whitespace-pre-wrap"
                      )}>
                        {msg.content}
                      </div>
                    </motion.div>
                  ))}
                  
                  {isStreaming && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-4 max-w-[85%]"
                    >
                      <div className="shrink-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                        <Bot className="h-4 w-4" />
                      </div>
                      <div className="rounded-2xl rounded-tl-sm px-4 py-3 text-sm bg-muted/50 text-foreground border border-border/50 whitespace-pre-wrap min-h-[44px]">
                        {streamedResponse}
                        <span className="inline-block w-1.5 h-4 ml-1 bg-primary align-middle animate-pulse" />
                      </div>
                    </motion.div>
                  )}
                </>
              )}
            </div>

            <div className="p-4 bg-background border-t border-border/40">
              <form onSubmit={handleSendMessage} className="relative flex items-center">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a clinical question..."
                  className="pr-12 py-6 rounded-xl border-border/60 focus-visible:ring-primary shadow-sm bg-muted/20"
                  disabled={isStreaming}
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  className="absolute right-1.5 h-9 w-9 rounded-lg"
                  disabled={!input.trim() || isStreaming}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
            <Bot className="h-16 w-16 mb-4 opacity-20" />
            <h3 className="text-xl font-medium text-foreground mb-2">AI Clinical Assistant</h3>
            <p className="max-w-md">Select a conversation from the sidebar or start a new one to assist with triage, differential diagnosis, and medical knowledge retrieval.</p>
          </div>
        )}
      </Card>
    </div>
  );
}