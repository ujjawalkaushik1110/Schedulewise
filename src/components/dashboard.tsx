"use client";

import { useState } from "react";
import { PlusCircle } from "lucide-react";

import { useLocalStorage } from "@/hooks/use-local-storage";
import type { ClassEntry, Task, StudySuggestion } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TimetableView } from "@/components/timetable-view";
import { TaskView } from "@/components/task-view";
import { AllClassesView } from "@/components/all-classes-view";
import { ClassForm } from "@/components/class-form";
import { TaskForm } from "@/components/task-form";
import { StudySuggestionModal } from "@/components/study-suggestion-modal";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function Dashboard() {
  const [classes, setClasses] = useLocalStorage<ClassEntry[]>("classes", []);
  const [tasks, setTasks] = useLocalStorage<Task[]>("tasks", []);
  const [activeTab, setActiveTab] = useState("timetable");
  const [isClassDialogOpen, setIsClassDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<StudySuggestion[]>([]);

  return (
    <div className="container mx-auto p-4 md:p-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <TabsList>
            <TabsTrigger value="timetable">Timetable</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="classes">All Classes</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <StudySuggestionModal
              classes={classes}
              tasks={tasks}
              isOpen={isSuggestionModalOpen}
              setIsOpen={setIsSuggestionModalOpen}
              suggestions={suggestions}
              setSuggestions={setSuggestions}
            />

            <Dialog open={isClassDialogOpen} onOpenChange={setIsClassDialogOpen}>
              <Button asChild>
                <div onClick={() => setIsClassDialogOpen(true)}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Class
                </div>
              </Button>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add a new class</DialogTitle>
                </DialogHeader>
                <ClassForm 
                  classes={classes}
                  setClasses={setClasses}
                  closeDialog={() => setIsClassDialogOpen(false)}
                />
              </DialogContent>
            </Dialog>

            <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
              <Button asChild variant="secondary">
                <div onClick={() => setIsTaskDialogOpen(true)}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Task
                </div>
              </Button>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add a new task</DialogTitle>
                </DialogHeader>
                <TaskForm 
                  classes={classes}
                  setTasks={setTasks}
                  closeDialog={() => setIsTaskDialogOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <TabsContent value="timetable">
          <TimetableView classes={classes} setClasses={setClasses} />
        </TabsContent>
        <TabsContent value="tasks">
          <TaskView tasks={tasks} setTasks={setTasks} classes={classes} />
        </TabsContent>
        <TabsContent value="classes">
          <AllClassesView classes={classes} setClasses={setClasses} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
