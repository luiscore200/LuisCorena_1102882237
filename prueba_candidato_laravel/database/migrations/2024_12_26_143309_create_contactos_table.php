    <?php

    use Illuminate\Database\Migrations\Migration;
    use Illuminate\Database\Schema\Blueprint;
    use Illuminate\Support\Facades\Schema;

    return new class extends Migration
    {
        /**
         * Run the migrations.
         */
        public function up(): void
        {
                Schema::create('contactos', function (Blueprint $table) {
                $table->id();
                $table->string('nombre');
                $table->string('email')->nullable();
                $table->string('telefono')->nullable();
                $table->string('direccion')->nullable();
                $table->text('notas')->nullable();

                $table->foreignId('entidad_id')
                    ->constrained('entidades')
                    ->cascadeOnDelete();

                $table->date('fecha_nacimiento')->nullable();
                $table->unsignedBigInteger('creado_por')->nullable();
                $table->timestamps();
            });
        }

        /**
         * Reverse the migrations.
         */
        public function down(): void
        {
            Schema::dropIfExists('contactos');
        }
    };
