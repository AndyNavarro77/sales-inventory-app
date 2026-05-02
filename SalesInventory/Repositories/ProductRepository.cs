using Microsoft.EntityFrameworkCore;
using SalesInventory.Data;
using SalesInventory.DTOs.Request;
using SalesInventory.DTOs.Response;
using SalesInventory.Models;

namespace SalesInventory.Repositories;

public interface IProductRepository : IRepository<Product>
{
    Task<PagedResult<Product>> GetPagedAsync(ProductQueryParams queryParams);
    Task<bool> NameExistsAsync(string name, int? excludeId = null);
    Task<IEnumerable<Product>> GetLowStockAsync();
    Task UpdateStockAsync(int productId, int quantityChange);
}

public class ProductRepository : IProductRepository
{
    private readonly AppDbContext _context;

    public ProductRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Product?> GetByIdAsync(int id) =>
        await _context.Products
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Id == id);

    public async Task<IEnumerable<Product>> GetAllAsync() =>
        await _context.Products.Include(p => p.Category).ToListAsync();

    public async Task<PagedResult<Product>> GetPagedAsync(ProductQueryParams q)
    {
        var query = _context.Products.Include(p => p.Category).AsQueryable();

        if (q.IsActive.HasValue)
            query = query.Where(p => p.IsActive == q.IsActive);

        if (q.CategoryId.HasValue)
            query = query.Where(p => p.CategoryId == q.CategoryId);

        if (!string.IsNullOrWhiteSpace(q.Search))
            query = query.Where(p => p.Name.Contains(q.Search) ||
                                     (p.Description != null && p.Description.Contains(q.Search)));

        if (q.LowStock == true)
            query = query.Where(p => p.Stock <= p.MinStock);

        query = (q.SortBy.ToLower(), q.SortDir.ToLower()) switch
        {
            ("price",     "asc")  => query.OrderBy(p => p.Price),
            ("price",     "desc") => query.OrderByDescending(p => p.Price),
            ("stock",     "asc")  => query.OrderBy(p => p.Stock),
            ("stock",     "desc") => query.OrderByDescending(p => p.Stock),
            ("createdat", "desc") => query.OrderByDescending(p => p.CreatedAt),
            ("createdat", "asc")  => query.OrderBy(p => p.CreatedAt),
            (_,           "desc") => query.OrderByDescending(p => p.Name),
            _                     => query.OrderBy(p => p.Name),
        };

        var total = await query.CountAsync();

        var items = await query
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .ToListAsync();

        return new PagedResult<Product>
        {
            Items = items,
            TotalCount = total,
            Page = q.Page,
            PageSize = q.PageSize
        };
    }

    public async Task<bool> NameExistsAsync(string name, int? excludeId = null)
    {
        var query = _context.Products.Where(p => p.Name == name);
        if (excludeId.HasValue)
            query = query.Where(p => p.Id != excludeId.Value);
        return await query.AnyAsync();
    }

    public async Task<IEnumerable<Product>> GetLowStockAsync() =>
        await _context.Products
            .Include(p => p.Category)
            .Where(p => p.IsActive && p.Stock <= p.MinStock)
            .OrderBy(p => p.Stock)
            .ToListAsync();

    public async Task<Product> AddAsync(Product entity)
    {
        _context.Products.Add(entity);
        await _context.SaveChangesAsync();
        return entity;
    }

    public async Task<Product> UpdateAsync(Product entity)
    {
        entity.UpdatedAt = DateTime.UtcNow;
        _context.Products.Update(entity);
        await _context.SaveChangesAsync();
        return entity;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var product = await _context.Products.FindAsync(id);
        if (product is null) return false;
        product.IsActive = false;
        product.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ExistsAsync(int id) =>
        await _context.Products.AnyAsync(p => p.Id == id);

    public async Task UpdateStockAsync(int productId, int quantityChange)
    {
        var product = await _context.Products.FindAsync(productId)
            ?? throw new KeyNotFoundException($"Product {productId} not found");

        product.Stock += quantityChange;

        if (product.Stock < 0)
            throw new InvalidOperationException($"Insufficient stock for product '{product.Name}'");

        product.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
    }
}