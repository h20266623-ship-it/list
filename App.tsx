import { useState, useEffect, FormEvent } from "react";
import { Plus, Trash2, CheckCircle2, Circle, Calendar as CalendarIcon, ListTodo, Filter } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

type FilterType = "all" | "active" | "completed";

export default function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem("todos");
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = (e?: FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    setTodos([newTodo, ...todos]);
    setInputValue("");
  };

  const toggleTodo = (id: string) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const clearCompleted = () => {
    setTodos(todos.filter((todo) => !todo.completed));
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  const completedCount = todos.filter((t) => t.completed).length;
  const progress = todos.length > 0 ? (completedCount / todos.length) * 100 : 0;

  const today = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date());

  return (
    <div className="min-h-screen bg-neutral-50 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md overflow-hidden">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-3xl font-bold tracking-tight text-neutral-900 flex items-center gap-2">
                    <ListTodo className="w-8 h-8 text-primary" />
                    하루 할 일
                  </CardTitle>
                  <CardDescription className="text-neutral-500 mt-1 flex items-center gap-1">
                    <CalendarIcon className="w-3 h-3" />
                    {today}
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="px-3 py-1 text-xs font-medium bg-neutral-100 text-neutral-600">
                  {completedCount} / {todos.length} 완료
                </Badge>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-neutral-100 h-1.5 rounded-full mt-6 overflow-hidden">
                <motion.div
                  className="bg-primary h-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Add Todo Input */}
              <form onSubmit={addTodo} className="flex gap-2">
                <Input
                  placeholder="새로운 할 일을 입력하세요..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="flex-1 bg-neutral-50 border-neutral-200 focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <Button type="submit" size="icon" className="shrink-0 shadow-sm hover:shadow-md transition-all">
                  <Plus className="w-5 h-5" />
                </Button>
              </form>

              {/* Filters */}
              <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                <div className="flex gap-1">
                  {(["all", "active", "completed"] as FilterType[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={cn(
                        "px-3 py-1 text-xs font-medium rounded-full transition-all",
                        filter === f
                          ? "bg-primary text-white shadow-sm"
                          : "text-neutral-500 hover:bg-neutral-100"
                      )}
                    >
                      {f === "all" ? "전체" : f === "active" ? "진행 중" : "완료"}
                    </button>
                  ))}
                </div>
                {completedCount > 0 && (
                  <button
                    onClick={clearCompleted}
                    className="text-xs text-neutral-400 hover:text-destructive transition-colors font-medium"
                  >
                    완료 삭제
                  </button>
                )}
              </div>

              {/* Todo List */}
              <ScrollArea className="h-[400px] pr-4 -mr-4">
                <div className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {filteredTodos.length > 0 ? (
                      filteredTodos.map((todo) => (
                        <motion.div
                          key={todo.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, x: -20 }}
                          transition={{ duration: 0.2 }}
                          className={cn(
                            "group flex items-center gap-3 p-3 rounded-xl border transition-all duration-200",
                            todo.completed
                              ? "bg-neutral-50 border-neutral-100 opacity-70"
                              : "bg-white border-neutral-200 shadow-sm hover:shadow-md hover:border-primary/30"
                          )}
                        >
                          <Checkbox
                            checked={todo.completed}
                            onCheckedChange={() => toggleTodo(todo.id)}
                            className="w-5 h-5 rounded-full border-2 border-neutral-300 data-[state=checked]:border-primary data-[state=checked]:bg-primary transition-all"
                          />
                          <span
                            className={cn(
                              "flex-1 text-sm font-medium transition-all duration-300",
                              todo.completed
                                ? "text-neutral-400 line-through decoration-2"
                                : "text-neutral-700"
                            )}
                          >
                            {todo.text}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteTodo(todo.id)}
                            className="opacity-0 group-hover:opacity-100 h-8 w-8 text-neutral-400 hover:text-destructive hover:bg-destructive/10 transition-all rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </motion.div>
                      ))
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-12 text-neutral-400"
                      >
                        <div className="bg-neutral-100 p-4 rounded-full mb-4">
                          <Filter className="w-8 h-8 opacity-20" />
                        </div>
                        <p className="text-sm font-medium">할 일이 없습니다.</p>
                        <p className="text-xs mt-1">새로운 목표를 추가해보세요!</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </motion.div>

        {/* Footer Info */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-8 text-neutral-400 text-xs font-medium tracking-wide uppercase"
        >
          당신의 하루를 응원합니다 ✨
        </motion.p>
      </div>
    </div>
  );
}
