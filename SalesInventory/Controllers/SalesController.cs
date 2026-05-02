using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SalesInventory.DTOs.Request;
using SalesInventory.DTOs.Response;
using SalesInventory.Services;

namespace SalesInventory.Controllers;

[ApiController]
[Route("api/sales")]
[Authorize]
public class SalesController : ControllerBase
{
    private readonly ISaleService _saleService;

    public SalesController(ISaleService saleService) => _saleService = saleService;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<SaleResponse>>>> GetAll(
        [FromQuery] SaleQueryParams queryParams)
    {
        var result = await _saleService.GetPagedAsync(queryParams);
        return Ok(ApiResponse<PagedResult<SaleResponse>>.Ok(result));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<SaleResponse>>> GetById(int id)
    {
        var result = await _saleService.GetByIdAsync(id);
        return Ok(ApiResponse<SaleResponse>.Ok(result));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<SaleResponse>>> Create(
        [FromBody] CreateSaleRequest request)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var result = await _saleService.CreateAsync(request, userId);
        return CreatedAtAction(nameof(GetById), new { id = result.Id },
            ApiResponse<SaleResponse>.Ok(result, "Sale created successfully"));
    }

    [HttpDelete("{id:int}/cancel")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<object>>> Cancel(int id)
    {
        await _saleService.CancelAsync(id);
        return Ok(ApiResponse<object>.Ok(null!, "Sale cancelled and stock restored"));
    }
}