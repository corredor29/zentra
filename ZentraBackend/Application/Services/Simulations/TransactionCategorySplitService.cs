using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Transactions;
using Application.DTOs.Transactions.Requests;
using Application.DTOs.Transactions.Responses;
using Domain.Entities.Transactions;
using Domain.ValueObjects.Transactions.TransactionCategorySplit;

namespace Application.Services.Transactions
{
    public class TransactionCategorySplitService : ITransactionCategorySplitService
    {
        private readonly IUnitOfWork _unitOfWork;

        public TransactionCategorySplitService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<TransactionSplitDetailResponse>> GetByTransactionIdAsync(
            Guid userId,
            Guid transactionId)
        {
            var splits = await _unitOfWork.TransactionCategorySplits.GetByTransactionIdAsync(transactionId);
            var results = new List<TransactionSplitDetailResponse>(splits.Count);

            foreach (var split in splits)
            {
                var category = split.Category ?? await _unitOfWork.Categories.GetByIdAsync(split.CategoryId);
                if (category is not null && category.UserId == userId)
                {
                    results.Add(new TransactionSplitDetailResponse(
                        category.Id,
                        category.Name.Value,
                        category.ColorHex.Value,
                        split.AllocatedAmount.Value
                    ));
                }
            }

            return results;
        }

        public async Task AllocateSplitsAsync(Guid transactionId, IReadOnlyList<CategorySplitItemRequest> splits)
        {
            if (splits is null || splits.Count == 0)
                return;

            var entities = splits.Select(s => new TransactionCategorySplit(
                transactionId,
                s.CategoryId,
                new AllocatedAmount(s.AllocatedAmount)
            )).ToList();

            await _unitOfWork.TransactionCategorySplits.AddRangeAsync(entities);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}