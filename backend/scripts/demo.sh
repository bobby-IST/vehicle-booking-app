#!/usr/bin/env bash
# Live walkthrough of every endpoint. Usage: BASE=http://localhost:5000 ./scripts/demo.sh
BASE=${BASE:-http://localhost:5000}
J='Content-Type: application/json'
pp() { if command -v jq >/dev/null; then jq -c "$1"; else cat; fi; }
step() { printf '\n\033[1;36m### %s\033[0m\n' "$1"; }
S=$(date -d '+20 days' +%F 2>/dev/null || date -v+20d +%F); E=$(date -d '+23 days' +%F 2>/dev/null || date -v+23d +%F)

step "1. Health";                curl -s $BASE/api/health | pp .
step "2. Register user";         curl -s -X POST $BASE/api/auth/register -H "$J" -d '{"name":"Asha Rao","email":"asha'$RANDOM'@example.com","password":"Secret123"}' | pp '{ok:.success,role:.data.user.role}'
ADMIN=$(curl -s -X POST $BASE/api/auth/login -H "$J" -d '{"email":"admin@vehiclebook.com","password":"Admin@12345"}' | sed -E 's/.*"token":"([^"]+)".*/\1/')
USER=$(curl -s -X POST $BASE/api/auth/login -H "$J" -d '{"email":"user@example.com","password":"User@12345"}' | sed -E 's/.*"token":"([^"]+)".*/\1/')
echo "tokens acquired (admin ${#ADMIN} chars, user ${#USER} chars)"
step "4. GET /me";               curl -s $BASE/api/auth/me -H "Authorization: Bearer $USER" | pp '{email:.data.email,role:.data.role}'
step "5. List SUVs (public)";    curl -s "$BASE/api/vehicles?type=suv&sortBy=pricePerDay&order=asc" | pp '[.data[]|{name,pricePerDay}]'
VID=$(curl -s "$BASE/api/vehicles?search=creta" | sed -E 's/.*"data":\[\{"id":"([^"]+)".*/\1/')
step "6. Availability";          curl -s "$BASE/api/vehicles/$VID/availability?startDate=$S&endDate=$E" | pp .data
step "7. User books vehicle";    R=$(curl -s -X POST $BASE/api/bookings -H "$J" -H "Authorization: Bearer $USER" -d "{\"vehicleId\":\"$VID\",\"startDate\":\"$S\",\"endDate\":\"$E\"}"); echo "$R" | pp '{status:.data.status,days:.data.days,total:.data.totalPrice}'
BID=$(echo "$R" | sed -E 's/.*"data":\{"id":"([^"]+)".*/\1/')
step "8. Double-book -> 409";    curl -s -X POST $BASE/api/bookings -H "$J" -H "Authorization: Bearer $USER" -d "{\"vehicleId\":\"$VID\",\"startDate\":\"$S\",\"endDate\":\"$E\"}" | pp .
step "9. My bookings";           curl -s $BASE/api/bookings/my -H "Authorization: Bearer $USER" | pp '[.data[]|{id,status,vehicle:.vehicle.name}]'
step "10. User tries admin route -> 403"; curl -s $BASE/api/bookings -H "Authorization: Bearer $USER" | pp .
step "11. Admin confirms booking";        curl -s -X PATCH $BASE/api/bookings/$BID/status -H "$J" -H "Authorization: Bearer $ADMIN" -d '{"status":"confirmed"}' | pp '{status:.data.status}'
step "12. Admin lists all bookings";      curl -s $BASE/api/bookings -H "Authorization: Bearer $ADMIN" | pp '{total:.meta.total}'
step "13. Admin adds a vehicle";          curl -s -X POST $BASE/api/vehicles -H "$J" -H "Authorization: Bearer $ADMIN" -d '{"name":"Demo Bike","brand":"Bajaj","model":"Pulsar","type":"bike","year":2024,"seats":2,"transmission":"manual","fuel":"petrol","pricePerDay":700,"licensePlate":"KA05ZZ'$RANDOM'"}' | pp '{ok:.success,id:.data.id}'
step "14. User cancels booking";          curl -s -X PATCH $BASE/api/bookings/$BID/cancel -H "Authorization: Bearer $USER" | pp '{status:.data.status}'
step "15. Admin lists users";             curl -s $BASE/api/users -H "Authorization: Bearer $ADMIN" | pp '{total:.meta.total}'
step "16. Validation error example";      curl -s -X POST $BASE/api/auth/register -H "$J" -d '{"name":"x","email":"nope","password":"1"}' | pp .
