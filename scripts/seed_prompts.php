<?php
require_once __DIR__ . '/../config/database.php';

class PromptsSeeder {
    private $pdo;
    
    public function __construct() {
        $this->pdo = Database::getInstance()->getConnection();
    }
    
    public function seed() {
        try {
            echo "Starting prompts seeding...\n";
            
            // Read and execute the SQL seed file
            $seedSql = file_get_contents(__DIR__ . '/../database/seeds/prompts_seed.sql');
            
            if (!$seedSql) {
                throw new Exception("Could not read seed file");
            }
            
            // Execute the seed SQL
            $this->pdo->exec($seedSql);
            
            // Verify the data was inserted
            $stmt = $this->pdo->query("SELECT COUNT(*) as count FROM prompts");
            $result = $stmt->fetch(PDO::FETCH_ASSOC);
            
            echo "Successfully seeded {$result['count']} prompts\n";
            
            // Show distribution by source
            $stmt = $this->pdo->query("
                SELECT source, COUNT(*) as count, 
                       AVG(score) as avg_score,
                       MIN(score) as min_score,
                       MAX(score) as max_score
                FROM prompts 
                GROUP BY source 
                ORDER BY source
            ");
            
            echo "\nSeed data distribution:\n";
            echo "Source\t\tCount\tAvg Score\tMin\tMax\n";
            echo "----------------------------------------\n";
            
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                printf("%-12s\t%d\t%.1f\t\t%d\t%d\n", 
                    $row['source'], 
                    $row['count'], 
                    $row['avg_score'],
                    $row['min_score'],
                    $row['max_score']
                );
            }
            
            echo "\nSeeding completed successfully!\n";
            
        } catch (Exception $e) {
            echo "Error seeding prompts: " . $e->getMessage() . "\n";
            exit(1);
        }
    }
    
    public function clear() {
        try {
            echo "Clearing existing prompts...\n";
            $this->pdo->exec("DELETE FROM prompts");
            $this->pdo->exec("ALTER TABLE prompts AUTO_INCREMENT = 1");
            echo "Prompts cleared successfully!\n";
        } catch (Exception $e) {
            echo "Error clearing prompts: " . $e->getMessage() . "\n";
            exit(1);
        }
    }
}

// Command line interface
if (php_sapi_name() === 'cli') {
    $seeder = new PromptsSeeder();
    
    $command = $argv[1] ?? 'seed';
    
    switch ($command) {
        case 'clear':
            $seeder->clear();
            break;
        case 'seed':
        default:
            $seeder->seed();
            break;
        case 'reseed':
            $seeder->clear();
            $seeder->seed();
            break;
    }
}
?>