using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using TaskPortal.API.DTOs;
using TaskPortal.API.Models;
using TaskPortal.API.Services;

namespace TaskPortal.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly UserManager<AppUser> _userManager;
    private readonly SignInManager<AppUser> _signInManager;
    private readonly ITokenService _tokenService;

    public AuthController(UserManager<AppUser> userManager, SignInManager<AppUser> signInManager, ITokenService tokenService)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _tokenService = tokenService;
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponseDto>> Register(RegisterDto dto)
    {
        if (await _userManager.FindByEmailAsync(dto.Email) != null)
            return BadRequest(new { message = "Email already in use." });

        var user = new AppUser
        {
            Email = dto.Email,
            UserName = dto.Email,
            DisplayName = dto.DisplayName
        };

        var result = await _userManager.CreateAsync(user, dto.Password);
        if (!result.Succeeded)
            return BadRequest(new { message = string.Join(", ", result.Errors.Select(e => e.Description)) });

        var token = _tokenService.CreateToken(user);
        return Ok(new AuthResponseDto(token, user.Id, user.Email!, user.DisplayName, DateTime.UtcNow.AddDays(7)));
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login(LoginDto dto)
    {
        var user = await _userManager.FindByEmailAsync(dto.Email);
        if (user == null) return Unauthorized(new { message = "Invalid credentials." });

        var result = await _signInManager.CheckPasswordSignInAsync(user, dto.Password, false);
        if (!result.Succeeded) return Unauthorized(new { message = "Invalid credentials." });

        var token = _tokenService.CreateToken(user);
        return Ok(new AuthResponseDto(token, user.Id, user.Email!, user.DisplayName, DateTime.UtcNow.AddDays(7)));
    }
}
