"use client";

import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { SortableTask } from "./sortable-task";
import { TaskItem } from "./task-item";
import type { Task, TaskList } from "@/lib/types";

export interface TaskGroupProps {
  id: string;
  title: string;
  subtitle?: string;
  tone?: "default" | "danger" | "mint" | "accent";
  tasks: Task[];
  lists: TaskList[];
  sortable?: boolean;
  collapsible?: boolean;
  defaultOpen?: boolean;
  hideHeader?: boolean;
  showList?: boolean;
  selectMode?: boolean;
  selectedIds?: Set<string>;
  onSelect?: (id: string) => void;
  onReorder?: (ids: string[]) => void;
  onOpen: (task: Task) => void;
  onToggle: (task: Task) => void;
  onFavorite: (task: Task) => void;
  onDelete: (task: Task) => void;
  onRestore?: (task: Task) => void;
  onPurge?: (task: Task) => void;
  onDuplicate?: (task: Task) => void;
}

export function TaskGroup({
  id,
  title,
  subtitle,
  tone = "default",
  tasks,
  lists,
  sortable = false,
  collapsible = false,
  defaultOpen = true,
  hideHeader = false,
  showList = false,
  selectMode = false,
  selectedIds,
  onSelect,
  onReorder,
  onOpen,
  onToggle,
  onFavorite,
  onDelete,
  onRestore,
  onPurge,
  onDuplicate,
}: TaskGroupProps) {
  const [open, setOpen] = useState(defaultOpen);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const ids = tasks.map((task) => task.id);
  const listById = new Map(lists.map((list) => [list.id, list]));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !onReorder) return;
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    onReorder(arrayMove(ids, oldIndex, newIndex));
  };

  const content = (
    <div className="space-y-1.5">
      {tasks.map((task) =>
        sortable && !selectMode ? (
          <SortableTask
            key={task.id}
            task={task}
            list={task.listId ? listById.get(task.listId) : undefined}
            showList={showList}
            onOpen={() => onOpen(task)}
            onToggle={() => onToggle(task)}
            onFavorite={() => onFavorite(task)}
            onDelete={() => onDelete(task)}
            onRestore={onRestore ? () => onRestore(task) : undefined}
            onPurge={onPurge ? () => onPurge(task) : undefined}
            onDuplicate={onDuplicate ? () => onDuplicate(task) : undefined}
          />
        ) : (
          <TaskItem
            key={task.id}
            task={task}
            list={task.listId ? listById.get(task.listId) : undefined}
            showList={showList}
            onOpen={() => onOpen(task)}
            onToggle={() => onToggle(task)}
            onFavorite={() => onFavorite(task)}
            onDelete={() => onDelete(task)}
            onRestore={onRestore ? () => onRestore(task) : undefined}
            onPurge={onPurge ? () => onPurge(task) : undefined}
            onDuplicate={onDuplicate ? () => onDuplicate(task) : undefined}
            selectMode={selectMode}
            selected={selectedIds?.has(task.id)}
            onSelect={() => onSelect?.(task.id)}
          />
        ),
      )}
    </div>
  );

  return (
    <section id={id} className="animate-rise">
      {hideHeader ? null : (
      <header className="mb-2 flex items-center gap-2 px-1">
        {collapsible ? (
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex items-center gap-2 text-left"
          >
            <ChevronDown
              className={cn("size-3.5 text-muted transition-transform", !open && "-rotate-90")}
            />
            <h2
              className={cn(
                "text-[13px] font-semibold tracking-tight",
                tone === "danger" ? "text-danger" : tone === "mint" ? "text-mint" : "text-ink",
              )}
            >
              {title}
            </h2>
          </button>
        ) : (
          <h2
            className={cn(
              "text-[13px] font-semibold tracking-tight",
              tone === "danger" ? "text-danger" : tone === "mint" ? "text-mint" : "text-ink",
            )}
          >
            {title}
          </h2>
        )}

        <Badge tone={tone === "danger" ? "danger" : tone === "mint" ? "mint" : "neutral"}>
          {tasks.length}
        </Badge>
        {subtitle ? <span className="ml-auto text-2xs text-muted">{subtitle}</span> : null}
      </header>
      )}

      {open ? (
        sortable && !selectMode ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={ids} strategy={verticalListSortingStrategy}>
              {content}
            </SortableContext>
          </DndContext>
        ) : (
          content
        )
      ) : null}
    </section>
  );
}
