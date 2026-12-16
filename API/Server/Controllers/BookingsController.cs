using System.Net;
using Core.DTOs;
using Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BookingsController(IBooking booking) : ControllerBase
    {
        //POST /api/bookings
        [HttpPost]
        public async Task<IActionResult> CreateBooking([FromBody] AddBookingDto bookingDto, CancellationToken cancellationToken)
        {
            var result = await booking.CreateAsync(bookingDto, cancellationToken);
            return ToActionResult(result);
        }

        //DELETE /api/bookings/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> CancelBooking([FromRoute] int id, CancellationToken cancellationToken)
        {
            var result = await booking.CancelAsync(id, cancellationToken);
            return ToActionResult(result);
        }

        private IActionResult ToActionResult(ResultStatusDto result)
        {
            if (!result.Success)
            {
                return StatusCode((int)result.StatusCode, new ApiError(result.Message ?? "The request is invalid."));
            }

            if (result.StatusCode == HttpStatusCode.NoContent)
            {
                return NoContent();
            }

            return StatusCode((int)result.StatusCode, result.Data);
        }
    }
}
