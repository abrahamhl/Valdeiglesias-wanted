-- Valdeiglesias Wanted — Cliente VI:MP (GTA VI sobre VODKA)

local activeBlip = nil

local function setWaypoint(x, y)
    if SetNewWaypoint then
        pcall(SetNewWaypoint, x + 0.0, y + 0.0)
    end
end

RegisterNetEvent('vw:modeStart', function(info)
    if type(info) ~= 'table' then return end
    setWaypoint(info.x, info.y)
    print(('[Valdeiglesias] %s iniciado en (%.1f, %.1f, %.1f)'):format(info.label or 'Modo', info.x or 0, info.y or 0, info.z or 0))
end)

RegisterNetEvent('vw:modeWaypoint', function(x, y, _z)
    setWaypoint(x, y)
end)

RegisterNetEvent('vw:modeStop', function()
    activeBlip = nil
    print('[Valdeiglesias] Modo finalizado.')
end)
