using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TaskPortal.API.Data;
using TaskPortal.API.DTOs;
using TaskPortal.API.Models;

namespace TaskPortal.API.Controllers;

[ApiController]
[Route("api/projects/{projectId}/tasks")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly AppDbContext _db;

    public TasksController(AppDbContext db)
    {
        _db = db;
    }

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)
                          ?? User.FindFirstValue("sub")
                          ?? throw new UnauthorizedAccessException();

    private async Task<Project?> GetOwnedProject(int projectId) =>
        await _db.Projects.FirstOrDefaultAsync(p => p.Id == projectId && p.OwnerId == UserId);

    private static TaskDto MapTask(TaskItem t) => new(
        t.Id, t.Title, t.Description,
        t.Stage.ToString(), t.Priority.ToString(),
        t.DueDate, t.CreatedAt, t.SortOrder, t.ProjectId
    );

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TaskDto>>> GetAll(int projectId)
    {
        if (await GetOwnedProject(projectId) == null) return NotFound();

        var tasks = await _db.Tasks
            .Where(t => t.ProjectId == projectId)
            .OrderBy(t => t.SortOrder)
            .ThenByDescending(t => t.CreatedAt)
            .ToListAsync();

        return Ok(tasks.Select(MapTask));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<TaskDto>> GetById(int projectId, int id)
    {
        if (await GetOwnedProject(projectId) == null) return NotFound();

        var task = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.ProjectId == projectId);
        if (task == null) return NotFound();

        return Ok(MapTask(task));
    }

    [HttpPost]
    public async Task<ActionResult<TaskDto>> Create(int projectId, CreateTaskDto dto)
    {
        if (await GetOwnedProject(projectId) == null) return NotFound();

        if (!Enum.TryParse<TaskPriority>(dto.Priority, true, out var priority))
            priority = TaskPriority.Medium;

        var maxOrder = await _db.Tasks
            .Where(t => t.ProjectId == projectId && t.Stage == TaskStage.Todo)
            .MaxAsync(t => (int?)t.SortOrder) ?? -1;

        var task = new TaskItem
        {
            Title = dto.Title,
            Description = dto.Description,
            Priority = priority,
            DueDate = dto.DueDate,
            ProjectId = projectId,
            Stage = TaskStage.Todo,
            SortOrder = maxOrder + 1
        };

        _db.Tasks.Add(task);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { projectId, id = task.Id }, MapTask(task));
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<TaskDto>> Update(int projectId, int id, UpdateTaskDto dto)
    {
        if (await GetOwnedProject(projectId) == null) return NotFound();

        var task = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.ProjectId == projectId);
        if (task == null) return NotFound();

        if (!Enum.TryParse<TaskStage>(dto.Stage, true, out var stage)) stage = task.Stage;
        if (!Enum.TryParse<TaskPriority>(dto.Priority, true, out var priority)) priority = task.Priority;

        task.Title = dto.Title;
        task.Description = dto.Description;
        task.Stage = stage;
        task.Priority = priority;
        task.DueDate = dto.DueDate;
        task.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(MapTask(task));
    }

    [HttpPatch("{id}/move")]
    public async Task<ActionResult<TaskDto>> Move(int projectId, int id, MoveTaskDto dto)
    {
        if (await GetOwnedProject(projectId) == null) return NotFound();

        var task = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.ProjectId == projectId);
        if (task == null) return NotFound();

        if (!Enum.TryParse<TaskStage>(dto.Stage, true, out var stage))
            return BadRequest(new { message = "Invalid stage." });

        task.Stage = stage;
        task.SortOrder = dto.SortOrder;
        task.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(MapTask(task));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int projectId, int id)
    {
        if (await GetOwnedProject(projectId) == null) return NotFound();

        var task = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.ProjectId == projectId);
        if (task == null) return NotFound();

        _db.Tasks.Remove(task);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
