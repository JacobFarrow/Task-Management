namespace TaskPortal.API.DTOs;

public record RegisterDto(
    string Email,
    string Password,
    string DisplayName
);

public record LoginDto(
    string Email,
    string Password
);

public record AuthResponseDto(
    string Token,
    string UserId,
    string Email,
    string DisplayName,
    DateTime Expires
);

public record ProjectDto(
    int Id,
    string Name,
    string Description,
    string Color,
    DateTime CreatedAt,
    int TaskCount
);

public record CreateProjectDto(
    string Name,
    string Description,
    string Color
);

public record UpdateProjectDto(
    string Name,
    string Description,
    string Color
);

public record TaskDto(
    int Id,
    string Title,
    string Description,
    string Stage,
    string Priority,
    DateTime? DueDate,
    DateTime CreatedAt,
    int SortOrder,
    int ProjectId
);

public record CreateTaskDto(
    string Title,
    string Description,
    string Priority,
    DateTime? DueDate
);

public record UpdateTaskDto(
    string Title,
    string Description,
    string Stage,
    string Priority,
    DateTime? DueDate
);

public record MoveTaskDto(
    string Stage,
    int SortOrder
);
