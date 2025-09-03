"use client";

import { useState } from "react";
import { Lightbulb, Loader2 } from "lucide-react";
import { suggestStudyTimes } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import type { ClassEntry, Task, StudySuggestion } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";

interface StudySuggestionModalProps {
  classes: ClassEntry[];
  tasks: Task[];
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  suggestions: StudySuggestion[];
  setSuggestions: (suggestions: StudySuggestion[]) => void;
}

export function StudySuggestionModal({
  classes,
  tasks,
  isOpen,
  setIsOpen,
  suggestions,
  setSuggestions,
}: StudySuggestionModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGetSuggestions = async () => {
    setIsLoading(true);
    try {
      const nonEmptyTasks = tasks.filter(task => !task.isCompleted);
      if (classes.length === 0 || nonEmptyTasks.length === 0) {
        toast({
          variant: "destructive",
          title: "Not enough data",
          description: "Please add some classes and upcoming tasks to get study suggestions.",
        });
        setIsLoading(false);
        return;
      }

      const result = await suggestStudyTimes({
        schedule: JSON.stringify(classes),
        tasks: JSON.stringify(nonEmptyTasks),
      });
      
      const parsedSuggestions = JSON.parse(result.suggestions) as StudySuggestion[];
      setSuggestions(parsedSuggestions);
      setIsOpen(true);

    } catch (error) {
      console.error("Failed to get study suggestions:", error);
      toast({
        variant: "destructive",
        title: "Something went wrong",
        description: "Could not generate study suggestions. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <>
      <Button onClick={handleGetSuggestions} disabled={isLoading} variant="outline">
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Lightbulb className="mr-2 h-4 w-4" />
        )}
        Get Study Plan
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">Your AI-Powered Study Plan</DialogTitle>
            <DialogDescription>
              Here are some suggested study slots based on your schedule and tasks.
            </DialogDescription>
          </DialogHeader>
          
          <div className="max-h-[60vh] overflow-y-auto pr-4 space-y-4">
            {suggestions.length > 0 ? (
              suggestions.map((suggestion, index) => (
                <Card key={index} className="bg-secondary/50">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{suggestion.task}</p>
                      <p className="text-sm text-muted-foreground">{suggestion.subject}</p>
                    </div>
                    <div className="text-right">
                       <Badge>{suggestion.day}</Badge>
                       <p className="text-sm font-medium mt-1">{suggestion.startTime} - {suggestion.endTime}</p>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-10">
                <p className="text-muted-foreground">No suggestions available.</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button onClick={() => setIsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
