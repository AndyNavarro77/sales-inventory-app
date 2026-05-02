using System.ComponentModel.DataAnnotations;

namespace SalesInventory.DTOs.Request;

public class CreateSaleRequest
{
    [Required]
    [MinLength(1, ErrorMessage = "Sale must have at least one item")]
    public List<SaleItemRequest> Items { get; set; } = new();

    [StringLength(500)]
    public string? Notes { get; set; }
}

public class SaleItemRequest
{
    [Required]
    public int ProductId { get; set; }

    [Required]
    [Range(1, int.MaxValue, ErrorMessage = "Quantity must be at least 1")]
    public int Quantity { get; set; }
}

public class SaleQueryParams
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 10;
    public DateTime? From { get; set; }
    public DateTime? To { get; set; }
    public string? Status { get; set; }
}