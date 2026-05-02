using SalesInventory.DTOs.Request;
using SalesInventory.DTOs.Response;
using SalesInventory.Models;
using SalesInventory.Repositories;

namespace SalesInventory.Services;

public interface ISaleService
{
    Task<PagedResult<SaleResponse>> GetPagedAsync(SaleQueryParams queryParams);
    Task<SaleResponse> GetByIdAsync(int id);
    Task<SaleResponse> CreateAsync(CreateSaleRequest request, int userId);
    Task CancelAsync(int id);
}

public class SaleService : ISaleService
{
    private readonly ISaleRepository _saleRepo;
    private readonly IProductRepository _productRepo;

    public SaleService(ISaleRepository saleRepo, IProductRepository productRepo)
    {
        _saleRepo = saleRepo;
        _productRepo = productRepo;
    }

    public async Task<PagedResult<SaleResponse>> GetPagedAsync(SaleQueryParams queryParams)
    {
        var paged = await _saleRepo.GetPagedAsync(queryParams);
        return new PagedResult<SaleResponse>
        {
            Items = paged.Items.Select(MapToResponse).ToList(),
            TotalCount = paged.TotalCount,
            Page = paged.Page,
            PageSize = paged.PageSize
        };
    }

    public async Task<SaleResponse> GetByIdAsync(int id)
    {
        var sale = await _saleRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Sale with id {id} not found");
        return MapToResponse(sale);
    }

    public async Task<SaleResponse> CreateAsync(CreateSaleRequest request, int userId)
    {
        var saleItems = new List<SaleItem>();
        decimal total = 0;

        foreach (var itemReq in request.Items)
        {
            var product = await _productRepo.GetByIdAsync(itemReq.ProductId)
                ?? throw new KeyNotFoundException($"Product {itemReq.ProductId} not found");

            if (!product.IsActive)
                throw new InvalidOperationException($"Product '{product.Name}' is not available");

            if (product.Stock < itemReq.Quantity)
                throw new InvalidOperationException(
                    $"Insufficient stock for '{product.Name}'. Available: {product.Stock}");

            total += product.Price * itemReq.Quantity;

            saleItems.Add(new SaleItem
            {
                ProductId = product.Id,
                Quantity = itemReq.Quantity,
                UnitPrice = product.Price
            });
        }

        var sale = new Sale
        {
            UserId = userId,
            Total = total,
            Notes = request.Notes,
            Items = saleItems
        };

        var created = await _saleRepo.AddAsync(sale);

        foreach (var item in request.Items)
            await _productRepo.UpdateStockAsync(item.ProductId, -item.Quantity);

        return await GetByIdAsync(created.Id);
    }

    public async Task CancelAsync(int id)
    {
        var sale = await _saleRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Sale with id {id} not found");

        if (sale.Status == "Cancelled")
            throw new InvalidOperationException("Sale is already cancelled");

        foreach (var item in sale.Items)
            await _productRepo.UpdateStockAsync(item.ProductId, item.Quantity);

        await _saleRepo.DeleteAsync(id);
    }

    private static SaleResponse MapToResponse(Sale s) => new()
    {
        Id = s.Id,
        UserId = s.UserId,
        Username = s.User?.Username ?? string.Empty,
        Total = s.Total,
        Status = s.Status,
        Notes = s.Notes,
        CreatedAt = s.CreatedAt,
        Items = s.Items.Select(i => new SaleItemResponse
        {
            ProductId = i.ProductId,
            ProductName = i.Product?.Name ?? string.Empty,
            Quantity = i.Quantity,
            UnitPrice = i.UnitPrice,
            Subtotal = i.Subtotal
        }).ToList()
    };
}