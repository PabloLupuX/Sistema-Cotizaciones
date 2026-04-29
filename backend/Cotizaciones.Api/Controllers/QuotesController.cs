using Cotizaciones.Api.DTOs.Quotes;
using Cotizaciones.Api.Services.Quotes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/quotes")]
    [Authorize]
    public class QuotesController : ControllerBase
    {
        private readonly IQuoteService _quoteService;

        public QuotesController(IQuoteService quoteService)
        {
            _quoteService = quoteService;
        }

        [HttpGet]
        [Authorize(Policy = "view_quote")]
        public async Task<IActionResult> GetQuotes([FromQuery] QuoteQueryDto query)
        {
            var result = await _quoteService.GetQuotesAsync(query);
            return Ok(result);
        }

        [HttpGet("{id}")]
        [Authorize(Policy = "view_quote")]
        public async Task<IActionResult> GetQuote(int id)
        {
            var result = await _quoteService.GetQuoteByIdAsync(id);

            if (!result.Success)
                return NotFound(new { message = result.Message });

            return Ok(result.Data);
        }

        [HttpPost]
        [Authorize(Policy = "create_quote")]
        public async Task<IActionResult> CreateQuote(CreateQuoteDto dto)
        {
            var result = await _quoteService.CreateQuoteAsync(dto);

            if (!result.Success)
                return BadRequest(new { message = result.Message });

            return Ok(new
            {
                message = result.Message,
                data = result.Data
            });
        }

        [HttpPatch("{id}/status")]
        [Authorize(Policy = "edit_quote")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateQuoteStatusDto dto)
        {
            var result = await _quoteService.UpdateStatusAsync(id, dto);

            if (!result.Success)
                return BadRequest(new { message = result.Message });

            return Ok(new { message = result.Message });
        }

        [HttpDelete("{id}")]
        [Authorize(Policy = "delete_quote")]
        public async Task<IActionResult> DeleteQuote(int id)
        {
            var result = await _quoteService.DeleteQuoteAsync(id);

            if (!result.Success)
                return NotFound(new { message = result.Message });

            return Ok(new { message = result.Message });
        }

        [HttpGet("{id}/pdf")]
        [Authorize(Policy = "view_quote")]
        public async Task<IActionResult> DownloadPdf(int id)
        {
            var result = await _quoteService.GeneratePdfAsync(id);

            if (!result.Success)
                return BadRequest(new { message = result.Message });

            return File(
                result.Data.FileBytes,
                "application/pdf",
                result.Data.FileName
            );
        }
    }
}