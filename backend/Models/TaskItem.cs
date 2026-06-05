namespace TaskPortal.API.Models;

public enum TaskStage
{
    Todo = 0,
    InProgress = 1,
    Completed = 2
}

public enum TaskPriority
{
    Low = 0,
    Medium = 1,
    High = 2
}

public class TaskItem
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TaskStage Stage { get; set; } = TaskStage.Todo;
    public TaskPriority Priority { get; set; } = TaskPriority.Medium;
    public DateTime? DueDate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public int SortOrder { get; set; } = 0;

    // FK to project
    public int ProjectId { get; set; }
    public Project Project { get; set; } = null!;
}
