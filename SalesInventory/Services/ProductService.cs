using SalesInventory.DTOs.Request;
using SalesInventory.DTOs.Response;
using SalesInventory.Models;
using SalesInventory.Repositories;

namespace SalesInventory.Services;

public interface IProductService
{
    Task<PagedResult<ProductResponse>> GetPagedAsync(ProductQueryParams queryParams);
    Task<ProductResponse> GetByIdAsync(int id);
    Task<ProductResponse> CreateAsync(CreateProductRequest request);
    Task<ProductResponse> UpdateAsync(int id, UpdateProductRequest request);
    Task DeleteAsync(int id);
    Task<IEnumerable<ProductResponse>> GetLowStockAsync();
}

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepo;

    public ProductService(IProductRepository productRepo)
    {
        _productRepo = productRepo;
    }

    public async Task<PagedResult<ProductResponse>> GetPagedAsync(ProductQueryParams queryParams)
    {
        var paged = await _productRepo.GetPagedAsync(queryParams);
        return new PagedResult<ProductResponse>
        {
            Items = paged.Items.Select(MapToResponse).ToList(),
            TotalCount = paged.TotalCount,
            Page = paged.Page,
            PageSize = paged.PageSize
        };
    }

    public async Task<ProductResponse> GetByIdAsync(int id)
    {
        var product = await _productRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Product with id {id} not found");
        return MapToResponse(product);
    }

    public async Task<ProductResponse> CreateAsync(CreateProductRequest request)
    {
        if (await _productRepo.NameExistsAsync(request.Name))
            throw new InvalidOperationException($"A product named '{request.Name}' already exists");

        var product = new Product
        {
            Name = request.Name,
            Description = request.Description,
            Price = request.Price,
            Stock = request.Stock,
            MinStock = request.MinStock,
            CategoryId = request.CategoryId
        };

        var created = await _productRepo.AddAsync(product);
        return await GetByIdAsync(created.Id);
    }

    public async Task<ProductResponse> UpdateAsync(int id, UpdateProductRequest request)
    {
        var product = await _productRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Product with id {id} not found");

        if (await _productRepo.NameExistsAsync(request.Name, excludeId: id))
            throw new InvalidOperationException($"A product named '{request.Name}' already exists");

        product.Name = request.Name;
        product.Description = request.Description;
        product.Price = request.Price;
        product.Stock = request.Stock;
        product.MinStock = request.MinStock;
        product.CategoryId = request.CategoryId;
        product.IsActive = request.IsActive;

        await _productRepo.UpdateAsync(product);
        return await GetByIdAsync(id);
    }

    public async Task DeleteAsync(int id)
    {
        var exists = await _productRepo.ExistsAsync(id);
        if (!exists)
            throw new KeyNotFoundException($"Product with id {id} not found");

        await _productRepo.DeleteAsync(id);
    }

    public async Task<IEnumerable<ProductResponse>> GetLowStockAsync()
    {
        var products = await _productRepo.GetLowStockAsync();
        return products.Select(MapToResponse);
    }

    private static ProductResponse MapToResponse(Product p) => new()
    {
        Id = p.Id,
        Name = p.Name,
        Description = p.Description,
        Price = p.Price,
        Stock = p.Stock,
        MinStock = p.MinStock,
        IsLowStock = p.IsLowStock,
        IsActive = p.IsActive,
        CategoryId = p.CategoryId,
        CategoryName = p.Category?.Name ?? string.Empty,
        CreatedAt = p.CreatedAt,
        UpdatedAt = p.UpdatedAt
    };
}