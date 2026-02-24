<?php

namespace App\Http\Controllers;

use App\Models\Contacto;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class ContactoController extends Controller
{
    public function index()
    {
        $contactos = Contacto::with('entidad')->get();
        return response()->json($contactos, Response::HTTP_OK);
    }

    public function store(Request $request)
    {
        $validatedData = $request->validate([
            'nombre' => 'required|string|max:191',
            'email' => [
                'required',
                'email',
                Rule::unique('contactos')->where(function ($query) use ($request) {
                    return $query->where('nombre', $request->nombre);
                }),
            ],
            'identificacion' => 'required|string|max:191|unique:contactos,identificacion',
            'entidad_id' => 'required|exists:entidades,id',
            'telefono' => 'nullable|string|max:191',
            'direccion' => 'nullable|string|max:191',
            'notas' => 'nullable|string',
            'fecha_nacimiento' => 'nullable|date',
        ]);

        $contacto = Contacto::create($validatedData);

        return response()->json($contacto, Response::HTTP_CREATED);
    }

    public function show($id)
    {
        $contacto = Contacto::with('entidad')->find($id);

        if (!$contacto) {
            return response()->json(['error' => 'Contacto no encontrado'], Response::HTTP_NOT_FOUND);
        }

        return response()->json($contacto, Response::HTTP_OK);
    }

    public function update(Request $request, $id)
    {
        $contacto = Contacto::find($id);

        if (!$contacto) {
            return response()->json(['error' => 'Contacto no encontrado'], Response::HTTP_NOT_FOUND);
        }

        $validatedData = $request->validate([
            'nombre' => 'sometimes|required|string|max:191',
            'email' => [
                'sometimes',
                'required',
                'email',
                Rule::unique('contactos')
                    ->where(fn ($query) => $query->where('nombre', $request->nombre))
                    ->ignore($contacto->id),
            ],
            'identificacion' => 'sometimes|required|string|max:191|unique:contactos,identificacion,' . $contacto->id,
            'entidad_id' => 'sometimes|required|exists:entidades,id',
            'telefono' => 'nullable|string|max:191',
            'direccion' => 'nullable|string|max:191',
            'notas' => 'nullable|string',
            'fecha_nacimiento' => 'nullable|date',
        ]);

        $contacto->update($validatedData);

        return response()->json($contacto, Response::HTTP_OK);
    }

    public function destroy($id)
    {
        $contacto = Contacto::find($id);

        if (!$contacto) {
            return response()->json(['error' => 'Contacto no encontrado'], Response::HTTP_NOT_FOUND);
        }

        $contacto->delete();

        return response()->json(['message' => 'Contacto eliminado correctamente'], Response::HTTP_OK);
    }
}