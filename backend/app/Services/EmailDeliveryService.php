<?php

namespace App\Services;

use Illuminate\Mail\Mailable;
use Illuminate\Support\Facades\Mail;
use RuntimeException;

class EmailDeliveryService
{
    public function send(?string $recipient, Mailable $mail): void
    {
        if (!is_string($recipient) || filter_var($recipient, FILTER_VALIDATE_EMAIL) === false) {
            throw new RuntimeException('Email delivery recipient is missing or invalid.');
        }

        $runningUnitTests = defined('PHPUNIT_COMPOSER_INSTALL') || defined('__PHPUNIT_PHAR__');
        if (!$runningUnitTests && $this->usesNonDeliveryMailer(config('mail.default'))) {
            throw new RuntimeException('Email delivery is disabled by the configured mail transport.');
        }

        Mail::to($recipient)->send($mail);
    }

    private function usesNonDeliveryMailer(string $mailer): bool
    {
        $config = config("mail.mailers.{$mailer}", []);
        $transport = $config['transport'] ?? $mailer;

        if (in_array($transport, ['array', 'log', 'null'], true)) {
            return true;
        }

        if ($transport === 'failover') {
            foreach ($config['mailers'] ?? [] as $fallback) {
                if ($this->usesNonDeliveryMailer($fallback)) {
                    return true;
                }
            }
        }

        return false;
    }
}
