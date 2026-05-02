using Microsoft.EntityFrameworkCore;
using SalesInventory.Data;
using SalesInventory.DTOs.Request;
using SalesInventory.DTOs.Response;
using SalesInventory.Models;

namespace SalesInventory.Repositories;

public interface ISaleRepository : IRepository<Sale>
{
    Task<PagedResult<Sale>> GetPagedAsync(SaleQueryParams queryParams);
    Task<IEnumerable<Sale>> GetByUserAsync(int userId);
}

public class SaleRepository : ISaleRepository
{
    private readonly AppDbContext _context;

    public SaleRepository(AppDbContext context) => _context = context;

    public async Task<Sale?> GetByIdAsync(int id) =>
        await _context.Sales
            .Include(s => s.User)
            .Include(s => s.Items).ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(s => s.Id == id);

    public async Task<IEnumerable<Sale>> GetAllAsync() =>
        await _context.Sales
            .Include(s => s.User)
            .Include(s => s.Items)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync();

    public async Task<PagedResult<Sale>> GetPagedAsync(SaleQueryParams q)
    {
        var query = _context.Sales
            .Include(s => s.User)
            .Include(s => s.Items).ThenInclude(i => i.Product)
            .AsQueryable();

        if (q.From.HasValue)
            query = query.Where(s => s.CreatedAt >= q.From);
        if (q.To.HasValue)
            query = query.Where(s => s.CreatedAt <= q.To);
        if (!string.IsNullOrWhiteSpace(q.Status))
            query = query.Where(s => s.Status == q.Status);

        query = query.OrderByDescending(s => s.CreatedAt);

        var total = await query.CountAsync();
        var items = await query
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .ToListAsync();

        return new PagedResult<Sale>
        {
            Items = items,
            TotalCount = total,
            Page = q.Page,
            PageSize = q.PageSize
        };
    }

    public async Task<IEnumerable<Sale>> GetByUserAsync(int userId) =>
        await _context.Sales
            .Include(s => s.Items).ThenInclude(i => i.Product)
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync();

    public async Task<Sale> AddAsync(Sale entity)
    {
        _context.Sales.Add(entity);
        await _context.SaveChangesAsync();
        return entity;
    }

    public async Task<Sale> UpdateAsync(Sale entity)
    {
        _context.Sales.Update(entity);
        await _context.SaveChangesAsync();
        return entity;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var sale = await _context.Sales.FindAsync(id);
        if (sale is null) return false;
        sale.Status = "Cancelled";
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ExistsAsync(int id) =>
        await _context.Sales.AnyAsync(s => s.Id == id);
}